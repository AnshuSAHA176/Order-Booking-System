package handler

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
)

const (
	menuCacheKey = "menu:all"
	menuCacheTTL = 10 * time.Minute
)

type MenuHandler struct {
	svc *service.MenuService
	rdb *redis.Client
}

func NewMenuHandler(svc *service.MenuService, rdb *redis.Client) *MenuHandler {
	return &MenuHandler{
		svc: svc,
		rdb: rdb,
	}
}

func (h MenuHandler) Create(c *gin.Context) {
	var req dto.CreateMenuItemRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	item, err := h.svc.Create(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return

	}
	if h.rdb != nil {
		_ = h.rdb.Del(c.Request.Context(), menuCacheKey)
	}
	c.JSON(http.StatusCreated, item)

}

func (h *MenuHandler) List(c *gin.Context) {
	ctx := c.Request.Context()
	c.Header("Cache-Control", "public, max-age=60")
	if h.rdb != nil && c.Request.URL.RawQuery == "" {
		if cached, err := h.rdb.Get(ctx, menuCacheKey).Bytes(); err == nil {
			c.Header("X-Cache", "HIT")
			c.Data(http.StatusOK, "application/json; charset=utf-8", cached)
			return
		}
	}
	items, err := h.svc.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	payload, err := json.Marshal(items)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to encode menu"})
		return
	}
	if h.rdb != nil && c.Request.URL.RawQuery == "" {
		_ = h.rdb.Set(ctx, menuCacheKey, payload, menuCacheTTL).Err()
		c.Header("X-Cache", "MISS")
	}

	c.Data(http.StatusOK, "application/json; charset=utf-8", payload)
}

func (h *MenuHandler) Update(c *gin.Context) {
	id := c.Param("id")
	var req dto.UpdateMenuItemRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	item, err := h.svc.Update(c.Request.Context(), id, req)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "menu item not found"})
		return
	}
	if h.rdb != nil {
		_ = h.rdb.Del(c.Request.Context(), menuCacheKey).Err()
	}
	c.JSON(http.StatusOK, item)
}
