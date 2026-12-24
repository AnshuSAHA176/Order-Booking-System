package routes

import (
	"github.com/AnshuSAHA176/movie-order-system/src/internal/handler"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Setup(r *gin.Engine, staffHandler *handler.StaffHandler, tableHadler *handler.TableHandler,menuHandler *handler.MenuHandler, jwtSecret string) {
	v1 := r.Group("/api/v1")

	// Public login route
	v1.POST("/auth/login", staffHandler.Login)
	v1.GET("/menu",menuHandler.List)

	// Admin-only staff creation
	admin := v1.Group("/admin", middleware.AuthRequired(jwtSecret, "admin"))
	admin.POST("/staff", staffHandler.Create)
	admin.POST("/tables",tableHadler.Create)
	admin.GET("/tables",tableHadler.List)
	admin.POST("/menu",menuHandler.Create)
	admin.GET("/menu",menuHandler.List)

}
