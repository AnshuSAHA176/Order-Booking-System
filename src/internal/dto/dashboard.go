package dto

type DashboardSummary struct {
	TodayOrders int `db:"today_orders" json:"today_orders"`
	TodayRevenue float64 `db:"today_revenue" json:"today_revenue"`
	PendingOrders int `db:"pending_orders" json:"pending_orders"`
	ActiveOrders int `db:"active_orders" json:"active_orders"`
	ActiveTables int `db:"active_tables" json:"active_tables"`
}

type TopMenuItem struct {
	MenuItemID string `db:"menu_item_id" json:"menu_item_id"`
	Name string `db:"name" json:"name"`
	VegNonVeg string `db:"veg_nonveg" json:"veg_nonveg"`
	TotalQty 	int `db:"total_qty" json:"total_qty"`
	Revenue		float64 `db:"revenue" json:"revenue"`
}
