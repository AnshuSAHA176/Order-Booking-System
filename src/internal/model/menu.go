package model

import "time"

type MenuItem struct{
	ID string `json:"id"`
	Name string `json:"name"`
	Description string `json:"description"`
	Category string `json:"category"`
	Price float64 `json:"price"`
	ImageUrl string `json:"image_url"`
	IsAvalible bool `json:"is_avalable"`
	VegNonVeg string `json:"veg_nonveg"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

}
