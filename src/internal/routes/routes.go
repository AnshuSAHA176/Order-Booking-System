package routes

import (
	"github.com/AnshuSAHA176/movie-order-system/src/internal/handler"
	"github.com/AnshuSAHA176/movie-order-system/src/internal/middleware"
	"github.com/gin-gonic/gin"
)

func Setup(
	r *gin.Engine, staffHandler *handler.StaffHandler,
	tableHadler *handler.TableHandler,
	menuHandler *handler.MenuHandler,
	orderHandler *handler.OrderHandler,
	dashboardHandler *handler.DashboardHandler,
	jwtSecret string) {

	
	v1 := r.Group("/api/v1")

	// Public login route
	v1.POST("/auth/login", staffHandler.Login)
	v1.GET("/menu", menuHandler.List)
	v1.POST("/orders", orderHandler.Create)
	v1.GET("/orders/:id", orderHandler.GetByID)
	v1.POST("/waiter-calls", orderHandler.CallWaiter)

	// Admin-only staff creation
	admin := v1.Group("/admin", middleware.AuthRequired(jwtSecret, "admin"))
	admin.POST("/staff", staffHandler.Create)
	admin.POST("/tables", tableHadler.Create)
	admin.GET("/tables", tableHadler.List)
	admin.POST("/menu", menuHandler.Create)
	admin.GET("/menu", menuHandler.List)
	admin.PATCH("/menu/:id", menuHandler.Update)
	admin.PATCH("/tables/:id", tableHadler.Update)
	admin.DELETE("/orders/:id", orderHandler.Delete)

	admin.GET("/dashboard/summary", dashboardHandler.GetSummary)
	admin.GET("/dashboard/top-items", dashboardHandler.GetTopItems)

	// Admin & Kitchen routes
	staff := v1.Group("", middleware.AuthRequired(jwtSecret, "admin", "kitchen","waiter"))
	staff.GET("/orders", orderHandler.List)
	staff.PATCH("/orders/:id/status", orderHandler.UpdateStatus)
	staff.GET("/orders/stream", orderHandler.Stream)
	staff.GET("/orders/:id/bill", orderHandler.GetBill)

	// UPDATE ORDER ITEM
	v1.PATCH("/orders/:id/items", middleware.AuthRequired(jwtSecret, "admin","waiter",), orderHandler.UpdateOrderItems)
	waiterCalls := v1.Group("/waiter-calls")
	waiterCalls.Use(middleware.AuthRequired(jwtSecret,"admin", "waiter"))
	{
		waiterCalls.GET("",orderHandler.ListWaiterCalls)
		waiterCalls.POST("/:id/accept",orderHandler.AcceptaiterCall)
	}
}
