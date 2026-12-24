CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_id UUID NOT NULL REFERENCES tables(id),
    status TEXT NOT NULL DEFAULT 'pending' 
                CHECK (status IN ('pending' , 'ready')),
    total_amount NUMERIC(10,2) NOT NULL CHECK (total_amount>=0),
    customer_lat DOUBLE PRECISION NOT NULL,
    customer_lng DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()


);

