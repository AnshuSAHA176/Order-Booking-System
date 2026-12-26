package service

import (
	"context"
	"errors"
	"math"
	"strings"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/model"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/repository"
)

type OrderService struct {
	orderRepo             *repository.OrderRepository
	tableRepo             *repository.TableReposatory
	menuRepo              *repository.MenuRepository
	resturantLat          float64
	resturantLng          float64
	geofeanceRediusMeters float64
}

func NewOrderService(
	orderRepo *repository.OrderRepository,
	tableRepo *repository.TableReposatory,
	menuRepo *repository.MenuRepository,
	resturantLat, resturantLng, geofeanceRediusMeters float64,
) *OrderService {
	return &OrderService{
		orderRepo:             orderRepo,
		tableRepo:             tableRepo,
		menuRepo:              menuRepo,
		resturantLat:          resturantLat,
		resturantLng:          resturantLng,
		geofeanceRediusMeters: geofeanceRediusMeters,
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
	return svc.orderRepo.Create(ctx, table.ID, totalAmount, req.Lat, req.Lng, orderItems)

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

func (s *OrderService) List(ctx context.Context, status string) ([]model.OrderDetail, error) {
	return s.orderRepo.List(ctx, strings.TrimSpace(status))
}

func (s *OrderService) FindByID (ctx context.Context, orderID string) (model.OrderDetail,error){
	return  s.orderRepo.FindByID(ctx,strings.TrimSpace(orderID))
} 

var (
	ErrForbiddenStatus = errors.New("kitchen can only change status from pending to preparing")
	ErrOrderNotUpdated = errors.New("order not found or not in pending status")
)

func (s *OrderService) UpdateStatus(ctx context.Context, role, orderId, newStatus string) (model.Order, error) {
	newStatus = strings.TrimSpace(newStatus)

	if role == "admin" {
		return s.orderRepo.UpdatedStatus(ctx, orderId, newStatus)
	}
	if role == "kitchen" {
		if newStatus != "preparing" {
			return model.Order{}, ErrForbiddenStatus
		}
		order, err := s.orderRepo.UpdatedStatusIfCurrent(ctx, orderId, "pending", newStatus)
		if err != nil {
			return model.Order{}, ErrOrderNotUpdated
		}
		return order, nil
	}
	return model.Order{}, ErrForbiddenStatus

}
