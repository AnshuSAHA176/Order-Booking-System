package dto


type CreateTableRequest struct{
	TableNumber string `json:"table_number" binding:"required"`
	Capacity int `json:"capacity" binding:"required,min=1"`


}

type GuestSessionRequest struct {
	QrToken string `json:"qr_token" binding:"required"`


}
