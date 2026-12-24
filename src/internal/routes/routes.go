package routes

import (
	"github.com/AnshuSAHA176/movie-order-system/src/internal/handler"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Setup(r *gin.Engine, staffHandler *handler.StaffHandler, tableHadler *handler.TableHandler, jwtSecret string) {
	v1 := r.Group("/api/v1")

	// Public login route
	v1.POST("/auth/login", staffHandler.Login)

	// Admin-only staff creation
	admin := v1.Group("/admin", middleware.AuthRequired(jwtSecret, "admin"))
	admin.POST("/staff", staffHandler.Create)
	admin.POST("/tables",tableHadler.Create)
	admin.GET("/tables",tableHadler.List)

}
