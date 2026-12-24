package dto

type CreateMenuItemRequest struct {
	Name string `json:"name" binding:"required"`
	Description string `json:"description" binding:"required"`
	Category string `json:"category" binding:"category"`
	ImageUrl string `json:"image_url"`
	VegNonVeg string `json:"veg_nonveg" binging:"required,onoof=veg non-veg"`
}

