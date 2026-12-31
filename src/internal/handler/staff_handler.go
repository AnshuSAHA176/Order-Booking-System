package handler

import (
	"net/http"

	"github.com/AnshuSAHA176/movie-order-system/src/internal/dto"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/service"
	"github.com/gin-gonic/gin"
)

type StaffHandler struct {
	serv *service.StaffService
}

func NewStaffHandler(serv *service.StaffService) *StaffHandler {
	return &StaffHandler{
		serv: serv,
	}
}

func (h *StaffHandler) Create(c *gin.Context) {
	var req dto.CreateStaffRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	user, err := h.serv.Create(c.Request.Context(), req.Name, req.Email, req.Password, req.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create staff user"})
		return
	}
	c.JSON(http.StatusCreated, user)
}

func (h *StaffHandler) Login(c *gin.Context) {
	var req dto.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	token, user, err := h.serv.Login(c, req.Email, req.Password)

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}
	c.SetSameSite(http.SameSiteNoneMode)
	c.SetCookie(
		"access_token",
		token,
		24*60*60,
		"/",
		"",
		true,
		true,
	)
	c.JSON(http.StatusOK, gin.H{"message": "login successfully", "user": user})

}
