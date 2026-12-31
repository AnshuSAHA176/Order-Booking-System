package handler

import (
	"net/http"
	"strconv"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/gin-gonic/gin"
)

type DashboardHandler struct {
	svc *service.DashboardService
}

func NewDashboardHandler(svc *service.DashboardService) *DashboardHandler {
	return &DashboardHandler{svc: svc}
}

func (h *DashboardHandler) GetSummary(c *gin.Context) {
	summary, err := h.svc.GetSummary(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load dashboard summary"})
		return
	}
	c.JSON(http.StatusOK,summary)
}


func (h *DashboardHandler) GetTopItems (c *gin.Context){
	period := c.DefaultQuery("range","today")
	limit,_:= strconv.Atoi(c.DefaultQuery("limit","5"))	
	items,err := h.svc.GetTopItems(c.Request.Context(),period,limit)
	if err != nil{
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load top items "+err.Error()})
		return
	}
	c.JSON(http.StatusOK,items)

}