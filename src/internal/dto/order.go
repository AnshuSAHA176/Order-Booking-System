package dto

type OrderItemRequest struct {
	MenuItemId string `json:"menu_item_id" binding:"required,uuid"`
	Quantity   int    `json:"quantity" binding:"required,gt=0"`
}

type CreateOrderRequest struct {
	QrToken string             `json:"qr_token" binding:"required"`
	Name    string             `json:"name" binding:"required,min=1,max=100"`
	Lat     float64            `json:"lat" binding:"required"`
	Lng     float64            `json:"lng" binding:"required"`
	Items   []OrderItemRequest `json:"items" binding:"required,min=1,dive"`
}

type UpdateStatusRequest struct {
	Status string `json:"status" binding:"required,oneof=pending preparing ready paid cancelled"`
}

type UpdateOrderItemsRequest struct {
	NewItemQuantity map[string]int `json:"new_item_quantity"`
	DeleteItems     []string       `json:"delete_items"`
}
