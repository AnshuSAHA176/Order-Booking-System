package model

import "time"

type DiningTable struct{
	ID string `json:"id"`
	TableNumber string `json:"table_number"`
	QrToken string `json:"qr_token"`
	Capacity int `json:"capacity"`
	IsActive bool `json:"is_active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}