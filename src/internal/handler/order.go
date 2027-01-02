package handler

import (
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/sse"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type OrderHandler struct {
	svc    *service.OrderService
	broker *sse.Broker
}

func NewOrderHandler(svc *service.OrderService, broker *sse.Broker) *OrderHandler {
	return &OrderHandler{svc: svc, broker: broker}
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

func (h *OrderHandler) CallWaiter(c *gin.Context) {
	var req dto.CallWaiterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.svc.CallWaiter(c.Request.Context(), req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "waiter called"})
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
