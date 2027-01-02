package service

import (
	"context"
	"errors"
	"log"
	"math"
	"strings"
	"time"
	

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/model"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/repository"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/sse"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type OrderService struct {
	orderRepo             *repository.OrderRepository
	tableRepo             *repository.TableReposatory
	menuRepo              *repository.MenuRepository
	broker                *sse.Broker
	resturantLat          float64
	resturantLng          float64
	geofeanceRediusMeters float64
	gstRatePercent        float64
	restaurantName        string
	restaurantGSTIN       string
}

var allowedTransitions = map[string]map[string]bool{
	"pending":   {"preparing": true, "cancelled": true},
	"preparing": {"ready": true, "cancelled": true},
	"ready":     {"paid": true, "cancelled": true},
	"paid":      {},
	"cancelled": {},
}

var (
	ErrForbiddenOrderEdit = errors.New("only waiter or admin can modify order items")
	ErrOrderNotPending    = errors.New("order can only be modified while pending")
	ErrOrderItemNotFound  = errors.New("order item not found")
	ErrEmptyUpdate        = errors.New("provide menu_item_id or quantity to update")
	ErrInvalidQuantity    = errors.New("quantity must be greater than 0")
	ErrMenuItemUnavail    = errors.New("menu item unavailable or not found")
)

var (
	ErrForbiddenStatus   = errors.New("your role cannot set this status")
	ErrInvalidTransition = errors.New("invalid order status transition")
	ErrStatusConflict    = errors.New("order status was updated by someone else")
)

func NewOrderService(
	orderRepo *repository.OrderRepository,
	tableRepo *repository.TableReposatory,
	menuRepo *repository.MenuRepository,
	broker *sse.Broker,
	resturantLat, resturantLng, geofeanceRediusMeters, gstRatePercent float64,
	restaurantName, restaurantGSTIN string,
) *OrderService {
	return &OrderService{
		orderRepo:             orderRepo,
		tableRepo:             tableRepo,
		menuRepo:              menuRepo,
		broker:                broker,
		resturantLat:          resturantLat,
		resturantLng:          resturantLng,
		geofeanceRediusMeters: geofeanceRediusMeters,
		gstRatePercent:        gstRatePercent,
		restaurantName:        restaurantName,
		restaurantGSTIN:       restaurantGSTIN,
	}
}

func (svc *OrderService) Create(ctx context.Context, req dto.CreateOrderRequest) (model.Order, error) {

	table, err := svc.tableRepo.FindByQrToken(ctx, strings.TrimSpace(req.QrToken))
	if err != nil || !table.IsActive {
		return model.Order{}, errors.New("invalid or inactive table")
	}
	dist := haversineMeters(svc.resturantLat, svc.resturantLng, req.Lat, req.Lng)
	if dist > svc.geofeanceRediusMeters {
		return model.Order{}, errors.New("you must be inside the restaurant to place an order")
	}
	if len(req.Items) == 0 {
		return model.Order{}, errors.New("order must contain at least one item")
	}

	var totalAmount float64

	orderItems := make([]model.OrderItem, 0, len(req.Items))

	for _, itemReq := range req.Items {
		menuItem, err := svc.menuRepo.FindByID(ctx, itemReq.MenuItemId)
		if err != nil || !menuItem.IsAvailable {
			return model.Order{}, errors.New("menu item unavailable or not found")
		}
		totalAmount += menuItem.Price * float64(itemReq.Quantity)
		orderItems = append(orderItems, model.OrderItem{
			MenuItemID: menuItem.ID,
			Quantity:   itemReq.Quantity,
			UnitPrice:  menuItem.Price,
		})
	}
	totalAmount = math.Round(totalAmount*100) / 100
	order, err := svc.orderRepo.Create(ctx, table.ID, totalAmount, req.Lat, req.Lng, req.Name, orderItems)
	if err != nil {
		return model.Order{}, err
	}
	if svc.broker == nil {
		log.Println("SSE: broker is nil")
	} else {
		detail, err := svc.orderRepo.FindByID(ctx, order.ID)
		if err != nil {
			log.Printf("SSE: FindByIDWithDetails failed: %v\n", err)
		} else {
			log.Printf("SSE: publishing order.created for %s\n", order.ID)
			svc.broker.Publish("order.created", detail)
		}
	}
	return order, err
}

func haversineMeters(lat1, lng1, lat2, lng2 float64) float64 {
	const earthRadiusMeters = 6371000.0

	dLat := (lat2 - lat1) * math.Pi / 180
	dLng := (lng2 - lng1) * math.Pi / 180

	rLat1 := lat1 * math.Pi / 180
	rLat2 := lat2 * math.Pi / 180

	a := math.Sin(dLat/2)*math.Sin(dLat/2) +
		math.Cos(rLat1)*math.Cos(rLat2)*math.Sin(dLng/2)*math.Sin(dLng/2)
	c := 2 * math.Atan2(math.Sqrt(a), math.Sqrt(1-a))

	return earthRadiusMeters * c
}

func (s *OrderService) List(ctx context.Context, status, date string) ([]model.OrderDetail, error) {
	return s.orderRepo.List(ctx, strings.TrimSpace(status), date)
}

func (s *OrderService) FindByID(ctx context.Context, orderID string) (model.OrderDetail, error) {
	return s.orderRepo.FindByID(ctx, strings.TrimSpace(orderID))
}
func (s *OrderService) UpdateStatus(
	ctx context.Context,
	role, orderId, newStatus string,
) (*model.Order, error) {
	role = strings.ToLower(strings.TrimSpace(role))
	newStatus = strings.ToLower(strings.TrimSpace(newStatus))

	var expectedCurrent string

	switch role {
	case "waiter":
		if newStatus != "cancelled" {
			return nil, ErrForbiddenStatus
		}
		expectedCurrent = "pending"
	case "kitchen":
		switch newStatus {
		case "preparing":
			expectedCurrent = "pending"
		case "ready":
			expectedCurrent = "preparing"
		default:
			return nil, ErrForbiddenStatus
		}

	case "admin":
		current, err := s.orderRepo.FindByID(ctx, orderId)
		if err != nil {
			return nil, err
		}
		if !allowedTransitions[current.Status][newStatus] {
			return nil, ErrInvalidTransition
		}
		expectedCurrent = current.Status

	default:
		return nil, ErrForbiddenStatus
	}

	order, err := s.orderRepo.UpdatedStatusIfCurrent(ctx, orderId, expectedCurrent, newStatus)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrStatusConflict
		}
		return nil, err
	}

	if s.broker != nil {
		if details, err := s.orderRepo.FindByID(ctx, orderId); err == nil {
			s.broker.Publish("order.status_updated", details)
		}
	}

	return order, nil // use &order if UpdatedStatusIfCurrent returns (model.Order, error)
}

func (s *OrderService) CallWaiter(ctx context.Context, req dto.CallWaiterRequest) (map[string]any, error) {

	table, err := s.tableRepo.FindByQrToken(ctx, strings.TrimSpace(req.QRToken))
	if err != nil || !table.IsActive {
		return nil, errors.New("invalid or inactive table")
	}
	if haversineMeters(req.Lat, req.Lng, s.resturantLat, s.resturantLng) > s.geofeanceRediusMeters {
		return nil, errors.New("you must be inside the restaurant to call a waiter")
	}
	callID := uuid.NewString()
	payload := map[string]any{
		"id":           callID,
		"table_id":     table.ID,
		"table_number": table.TableNumber,
		"note":         req.Note,
		"called_at":    time.Now().UTC(),
	}
	if s.broker != nil {
		s.broker.Publish("waiter.called",
			payload)
	}
	return payload, nil
}

func (s *OrderService) Delete(ctx context.Context, id string) error {
	id = strings.TrimSpace(id)
	if err := s.orderRepo.Delete(ctx, id); err != nil {
		return err
	}
	if s.broker != nil {
		s.broker.Publish("order.delete", map[string]any{
			"id": id,
		})
	}
	return nil
}

func round2(v float64) float64 {
	return math.Round(v*100) / 100
}

func (s *OrderService) GetBill(ctx context.Context, orderID string) (*dto.BillResponse, error) {
	detail, err := s.orderRepo.FindByID(ctx, strings.TrimSpace(orderID))
	if err != nil {
		return nil, err
	}
	items := make([]dto.BillItem, 0, len(detail.Items))
	var subtotal float64

	for _, it := range detail.Items {
		lineTotal := round2(it.LineTotal)
		subtotal += lineTotal
		items = append(items, dto.BillItem{
			MenuItemID: it.MenuItemID,
			Name:       it.Name,
			VegNonVeg:  it.VegNonVeg,
			Quantity:   it.Quantity,
			UnitPrice:  it.UnitPrice,
			LineTotal:  it.LineTotal,
		})
	}
	subtotal = round2(subtotal)
	halfRate := s.gstRatePercent / 2
	cgst := round2(subtotal * halfRate / 100)
	sgst := round2(subtotal * halfRate / 100)
	totalTax := round2(cgst + sgst)
	grandTotal := round2(subtotal + totalTax)
	return &dto.BillResponse{
		OrderID:        detail.ID,
		Table_Number:   detail.TableNumber,
		Customer_name:  detail.Name,
		Status:         detail.Status,
		ResturantName:  s.restaurantName,
		GSTIN:          s.restaurantGSTIN,
		Items:          items,
		Subtotal:       subtotal,
		GSTRatePercent: s.gstRatePercent,
		CGSTRate:       halfRate,
		CGSTAmount:     cgst,
		SGSTRATE:       halfRate,
		SGSTAmount:     sgst,
		TotalTax:       totalTax,
		GrandTotal:     grandTotal,
		GeneratedAt:    time.Now(),
	}, nil
}

func (s *OrderService) UpdateOrderItems(
	ctx context.Context,
	role, orderID string,
	newItemQuantity map[string]int,
	deleteItems []string,
) (model.Order, error) {
	role = strings.ToLower(strings.TrimSpace(role))
	if role != "waiter" && role != "admin" {
		return model.Order{}, ErrForbiddenOrderEdit
	}
	deleteSet := make(map[string]bool, len(deleteItems))
	cleanDeletes := make([]string, 0, len(deleteItems))
	for _, id := range deleteItems {
		trimmed := strings.TrimSpace(id)
		if trimmed == "" || deleteSet[trimmed] {
			continue
		}
		deleteSet[trimmed] = true
		cleanDeletes = append(cleanDeletes, trimmed)
	}
	cleanUpdates := make(map[string]int, len(newItemQuantity))
	for id, qty := range newItemQuantity {
		trimmed := strings.TrimSpace(id)
		if trimmed == "" || deleteSet[trimmed] {
			continue
		}
		if qty <= 0 {
			return model.Order{}, ErrInvalidQuantity
		}
		cleanUpdates[trimmed] = qty
	}
	if len(cleanUpdates) == 0 && len(cleanDeletes) == 0 {
		return model.Order{}, ErrEmptyUpdate
	}
	order, err := s.orderRepo.UpdateOrderItem(ctx, orderID, cleanUpdates, cleanDeletes)
	if err != nil {
		switch {
		case errors.Is(err, repository.ErrOrderNotPending):
			return model.Order{}, ErrOrderNotPending
		case errors.Is(err, repository.ErrOrderItemNotFound):
			return model.Order{}, ErrOrderItemNotFound
		default:
			return model.Order{}, err
		}
	}
	if s.broker != nil {
		if detail, err := s.orderRepo.FindByID(ctx, orderID); err == nil {
			s.broker.Publish("order.updated", detail)
		}
	}
	return order, nil
}
