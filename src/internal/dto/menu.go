package dto

type CreateMenuItemRequest struct {
	Name        string  `json:"name" binding:"required"`
	Description string  `json:"description" binding:"required"`
	Price       float64 `json:"price" binding:"required,gte=0"`
	Category    string  `json:"category" binding:"required"`
	ImageUrl    string  `json:"image_url"`
	VegNonVeg   string  `json:"veg_nonveg" binging:"required,onoof=veg non-veg"`
}

type UpdateMenuItemRequest struct{
	Name *string `json:"name"`
	Description *string `json:"description"`
	Category *string 	`json:"category"`
	Price *float64 `json:"price" binding:"omitempty,gte=0"`
	ImageURL *string `json:"image_url"`
	IsAvailable *bool `json:"is_available"`
	VegNonVeg *string `json:"veg_nonveg" binding:"omitempty,oneof=veg non_veg"`	
}