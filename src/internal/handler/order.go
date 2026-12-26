package handler

import (
	"errors"
	"net/http"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/gin-gonic/gin"
)

type OrderHandler struct {
	svc *service.OrderService
}

func NewOrderHandler(svc *service.OrderService) *OrderHandler {
	return &OrderHandler{svc: svc}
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
	orders, err := h.svc.List(c.Request.Context(), status)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load orders"+err.Error()})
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
		case errors.Is(err, service.ErrOrderNotUpdated):
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		default:
			c.JSON(http.StatusNotFound, gin.H{"error": "order not found"})

		}
		return
	}
	c.JSON(http.StatusOK, order)
}


func (h *OrderHandler) GetByID (c *gin.Context){

	orderID := c.Param("id")
	order,err:= h.svc.FindByID(c.Request.Context(),orderID)
	if err!=nil{
		c.JSON(http.StatusNotFound, gin.H{"error": "order not found "+err.Error()})
		return
	}
	c.JSON(http.StatusOK,order)
}