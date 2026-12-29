ALTER TABLE orders
    DROP CONSTRAINT IF EXISTS order_status_check;

ALTER TABLE orders
    ADD CONSTRAINT order_status_check
    CHECK (status IN ('pending','preparing','ready','paid','cancelled'));