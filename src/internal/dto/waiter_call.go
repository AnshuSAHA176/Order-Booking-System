package dto

type CallWaiterRequest struct {
	QRToken string  `json:"qr_token" binding:"required"`
	Lat     float64 `json:"lat" binding:"required"`
	Lng     float64 `json:"lng" binding:"required"`
	Note    string  `json:"note"` // optional: e.g., "water", "bill please"
}