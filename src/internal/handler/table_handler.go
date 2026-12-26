package handler

import (
	"log"
	"net/http"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/gin-gonic/gin"
)

type TableHandler struct {
	svc *service.TableService
}

func NewTableHandler(svc *service.TableService) *TableHandler {
	return &TableHandler{svc: svc}
}

func (h *TableHandler) Create(c *gin.Context) {
	var req dto.CreateTableRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	log.Print(c.Request.Context())
	table, err := h.svc.Create(c.Request.Context(), req.TableNumber, req.Capacity)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, table)

}

func (h *TableHandler) List(c *gin.Context) {
	tables, err := h.svc.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load tables"})
		return
	}
	c.JSON(http.StatusOK, tables)
}

func (h *TableHandler) Update (c *gin.Context) {
	tableID:= c.Param("id")
	var req dto.UpdateTableRequest
	if err:= c.ShouldBindJSON(&req); err!= nil{
		c.JSON(http.StatusBadRequest,gin.H{"error":"error occurse "+err.Error()})
		return
	}
	table,err:= h.svc.Update(c.Request.Context(),tableID,req)
	if err != nil{
		c.JSON(http.StatusNotFound,gin.H{"error":"table not found "+err.Error()})
		return
	}
	c.JSON(http.StatusOK,table)
}