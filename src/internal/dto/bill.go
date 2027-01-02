package dto

import "time"

type BillItem struct {
	MenuItemID string  `json:"menu_item_id"`
	Name       string  `json:"name"`
	VegNonVeg  string  `json:"veg_nonveg"`
	Quantity   int     `json:"quantity"`
	UnitPrice  float64 `json:"unit_price"`
	LineTotal  float64 `json:"line_total"`
}

type BillResponse struct {
	OrderID        string     `json:"order_id"`
	Table_Number   string     `json:"table_number"`
	Status         string     `json:"status"`
	Customer_name           string     `json:"name"`
	ResturantName  string     `json:"restaurant_name,omitempty"`
	GSTIN          string     `json:"gstin,omitempty"`
	Items          []BillItem `json:"items"`
	Subtotal       float64    `json:"subtotal"`
	GSTRatePercent float64    `json:"gst_rate_percent"`
	CGSTRate       float64    `json:"cgst_rate_percent"`
	CGSTAmount     float64    `json:"cgst_amount"`
	SGSTRATE       float64    `json:"sgst_rate_percent"`
	SGSTAmount     float64    `json:"sgst_amount"`
	TotalTax       float64    `json:"total_tax"`
	GrandTotal     float64    `json:"grand_total"`
	GeneratedAt    time.Time  `json:"generated_at"`
}
