package model

import "time"

type Order struct {
	ID          string      `json:"id" db:"id"`
	TableID     string      `json:"table_id" db:"table_id"`
	Status      string      `json:"status" db:"status"`
	TotalAmount float64     `json:"total_amount" db:"total_amount"`
	Name        string      `json:"name" db:"name"`
	CustomerLat float64     `json:"customer_lat" db:"customer_lat"`
	CustomerLng float64     `json:"customer_lng" db:"customer_lng"`
	Items       []OrderItem `json:"items,omitempty" db:"-"`
	CreatedAt   time.Time   `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time   `json:"updated_at" db:"updated_at"`
}

type OrderItem struct {
	ID         string  `json:"id" db:"id"`
	OrderID    string  `json:"order_id" db:"order_id"`
	MenuItemID string  `json:"menu_item_id" db:"menu_item_id"`
	Quantity   int     `json:"quantity" db:"quantity"`
	UnitPrice  float64 `json:"unit_price" db:"unit_price"`
}

type OrderItemDetail struct {
	ID         string  `json:"id"`
	MenuItemID string  `json:"menu_item_id"`
	Name       string  `json:"name"`
	VegNonVeg  string  `json:"veg_nonveg"`
	Quantity   int     `json:"quantity"`
	UnitPrice  float64 `json:"unit_price"`
	LineTotal  float64 `json:"line_total"`
}

type OrderDetail struct {
	ID          string            `json:"id" db:"id"`
	TableID     string            `json:"table_id" db:"table_id"`
	Name        string            `json:"name" db:"name"`
	TableNumber string            `json:"table_number" db:"table_number"`
	Status      string            `json:"status" db:"status"`
	TotalAmount float64           `json:"total_amount" db:"total_amount"`
	CreatedAt   time.Time         `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time         `json:"updated_at" db:"updated_at"`
	Items       []OrderItemDetail `json:"items" db:"items"`
}
