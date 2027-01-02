package handler

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/sse"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/redis/go-redis/v9"
)

type OrderHandler struct {
	svc    *service.OrderService
	broker *sse.Broker
	rdb    *redis.Client
}

func NewOrderHandler(svc *service.OrderService, broker *sse.Broker, rdb *redis.Client) *OrderHandler {
	return &OrderHandler{svc: svc, broker: broker, rdb: rdb}
}

func (h *OrderHandler) Create(c *gin.Context) {
	var req dto.CreateOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	order, err := h.svc.Create(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, order)
}

func (h *OrderHandler) List(c *gin.Context) {
	status := c.Query("status")
	date := c.Query("date")

	if date != "" {
		if _, err := time.Parse("2006-01-02", date); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid date format, use YYYY-MM-DD"})
			return
		}
	}

	orders, err := h.svc.List(c.Request.Context(), status, date)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load orders: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, orders)
}

func (h *OrderHandler) UpdateStatus(c *gin.Context) {
	orderID := c.Param("id")
	var req dto.UpdateStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	role := c.GetString("role")

	order, err := h.svc.UpdateStatus(c.Request.Context(), role, orderID, req.Status)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrForbiddenStatus):
			c.JSON(http.StatusForbidden, gin.H{"error": err.Error()})
		case errors.Is(err, service.ErrInvalidTransition):
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		case errors.Is(err, service.ErrStatusConflict):
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		case errors.Is(err, pgx.ErrNoRows):
			c.JSON(http.StatusNotFound, gin.H{"error": "order not found"})
		default:
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update order status"})
		}
		return
	}
	c.JSON(http.StatusOK, order)
}

func (h *OrderHandler) GetByID(c *gin.Context) {

	orderID := c.Param("id")
	order, err := h.svc.FindByID(c.Request.Context(), orderID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "order not found " + err.Error()})
		return
	}
	c.JSON(http.StatusOK, order)
}

func (h *OrderHandler) Stream(c *gin.Context) {

	c.Header("Content-Type", "text/event-stream")
	c.Header("Cache-Control", "no-cache")
	c.Header("Connection", "keep-alive")
	c.Header("X-Accel-Buffering", "no")
	flusher, ok := c.Writer.(http.Flusher)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "streaming unsupported"})
		return
	}

	ch := h.broker.Subscribe()
	defer h.broker.UnSubscribe(ch)

	fmt.Fprint(c.Writer, ": connected\n\n")
	flusher.Flush()
	heartbeat := time.NewTicker(25 * time.Second)
	defer heartbeat.Stop()
	ctx := c.Request.Context()

	for {
		select {
		case <-ctx.Done():
			return
		case msg, open := <-ch:
			if !open {
				return
			}
			_, _ = c.Writer.Write(msg)
			flusher.Flush()
		case <-heartbeat.C:
			fmt.Fprint(c.Writer, ": ping\n\n")
			flusher.Flush()
		}
	}
}

const (
	callWaiterKey = "waiter:calls"
	callWaiterTTL = 4 * time.Hour
)

// WAITERS CALLS

func (h *OrderHandler) CallWaiter(c *gin.Context) {
	var req dto.CallWaiterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	payload, err := h.svc.CallWaiter(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	data, err := json.Marshal(payload)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to encode waiter call"})
		return
	}
	callID := payload["id"].(string)
	ctx := c.Request.Context()
	if err := h.rdb.HSet(ctx, callWaiterKey, callID, data).Err(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to save waiter call"})
		return
	}
	h.rdb.Expire(ctx, callWaiterKey, callWaiterTTL)
	c.JSON(http.StatusOK, gin.H{"message": "waiter called"})
}

func (h *OrderHandler) ListWaiterCalls(c *gin.Context) {
	rawMap, err := h.rdb.HGetAll(c.Request.Context(), callWaiterKey).Result()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load waiter calls"})
		return
	}
	calls := make([]map[string]any, 0, len(rawMap))
	for _, raw := range rawMap {
		var item map[string]any
		if err := json.Unmarshal([]byte(raw), &item); err == nil {
			calls = append(calls, item)
		}
	}
	c.JSON(http.StatusOK, calls)
}

func (h *OrderHandler) AcceptaiterCall(c *gin.Context) {
	callID := c.Param("id")
	waiterID := c.GetString("user_id")
	deleted, err := h.rdb.HDel(c.Request.Context(), callWaiterKey, callID).Result()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to accept call"})
		return
	}

	if deleted == 0 {
		c.JSON(http.StatusConflict, gin.H{"error": "call already accepted or expired"})
		return
	}
	if h.broker != nil {
		h.broker.Publish("waiter.call.accepted", map[string]any{
			"id":          callID,
			"accepted_by": waiterID,
			"accepted_at": time.Now().UTC(),
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "call accepted",
		"id":      callID,
	})

}

func (h *OrderHandler) Delete(c *gin.Context) {
	id := c.Param("id")
	if err := h.svc.Delete(c.Request.Context(), id); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{"error": "order not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete order"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "order deleted", "id": id})

}

func (h *OrderHandler) GetBill(c *gin.Context) {
	id := c.Param("id")
	bill, err := h.svc.GetBill(c.Request.Context(), id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{"error": "order not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate bill"})
		return
	}
	c.JSON(http.StatusOK, bill)
}

func (h *OrderHandler) UpdateOrderItems(c *gin.Context) {
	orderID := c.Param("id")
	var req dto.UpdateOrderItemsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error(), "message": `"{
  "new_item_quantity": {
    "item-uuid-1": 3,
    "item-uuid-2": 1
  },
  "delete_items": ["item-uuid-3"]
}"`},
		)
		return
	}
	role := c.GetString("role")
	order, err := h.svc.UpdateOrderItems(
		c.Request.Context(),
		role,
		orderID,
		req.NewItemQuantity,
		req.DeleteItems,
	)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrForbiddenOrderEdit):
			c.JSON(http.StatusForbidden, gin.H{"error": err.Error()})
		case errors.Is(err, service.ErrEmptyUpdate),
			errors.Is(err, service.ErrInvalidQuantity):
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		case errors.Is(err, service.ErrOrderNotPending):
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		case errors.Is(err, service.ErrOrderItemNotFound),
			errors.Is(err, pgx.ErrNoRows):
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		default:
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update order items"})
		}
		return
	}
	c.JSON(http.StatusOK, order)
}
