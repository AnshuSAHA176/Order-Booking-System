package sse

import "sync"

type Event struct{
	Type string `json:"type"`
	Data any `json:"data"`
}

type Broker struct{
	mu sync.RWMutex
	clients map[chan []byte]struct{}
}