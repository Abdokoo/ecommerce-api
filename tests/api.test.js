const request = require('supertest');
const app = require('../src/app');

let adminToken;
let customerToken;
let productId;
let orderId;

describe('POST /api/auth/register', () => {
  test('registers admin', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Admin', email: 'admin@test.com', password: 'password123', role: 'admin',
    });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    adminToken = res.body.token;
  });

  test('registers customer', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Customer', email: 'customer@test.com', password: 'password123',
    });
    expect(res.status).toBe(201);
    customerToken = res.body.token;
  });

  test('rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Dup', email: 'admin@test.com', password: 'password123',
    });
    expect(res.status).toBe(409);
  });

  test('rejects invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bad', email: 'not-an-email', password: 'password123',
    });
    expect(res.status).toBe(422);
  });
});

describe('POST /api/auth/login', () => {
  test('returns token on valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com', password: 'password123',
    });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  test('rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com', password: 'wrongpass',
    });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  test('returns user info when authenticated', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.user).toHaveProperty('email', 'admin@test.com');
  });

  test('rejects unauthenticated request', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Products', () => {
  test('GET /api/products — public, returns list', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });

  test('POST /api/products — admin can create', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Widget', description: 'A test widget', price: 9.99, category: 'gadgets', stock: 100 });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    productId = res.body.id;
  });

  test('POST /api/products — customer is forbidden', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ name: 'X', description: 'Y', price: 1, category: 'z', stock: 1 });
    expect(res.status).toBe(403);
  });

  test('POST /api/products — invalid price rejected', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'X', description: 'Y', price: -5, category: 'z', stock: 1 });
    expect(res.status).toBe(422);
  });

  test('GET /api/products/:id — returns product', async () => {
    const res = await request(app).get(`/api/products/${productId}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(productId);
  });

  test('GET /api/products/:id — 404 for unknown', async () => {
    const res = await request(app).get('/api/products/does-not-exist');
    expect(res.status).toBe(404);
  });

  test('PATCH /api/products/:id — admin can update', async () => {
    const res = await request(app)
      .patch(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 19.99 });
    expect(res.status).toBe(200);
    expect(res.body.price).toBe(19.99);
  });

  test('DELETE /api/products/:id — admin can delete', async () => {
    const prod = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'ToDelete', description: 'tmp', price: 1, category: 'x', stock: 1 });
    const res = await request(app)
      .delete(`/api/products/${prod.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });
});

describe('Orders', () => {
  test('POST /api/orders — customer can place order', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ items: [{ productId, quantity: 2 }] });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('totalAmount');
    orderId = res.body.id;
  });

  test('POST /api/orders — 401 without token', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ items: [{ productId, quantity: 1 }] });
    expect(res.status).toBe(401);
  });

  test('POST /api/orders — 422 empty items', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ items: [] });
    expect(res.status).toBe(422);
  });

  test('GET /api/orders — customer sees own orders', async () => {
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('GET /api/orders/:id — customer can read own order', async () => {
    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
  });

  test('PATCH /api/orders/:id/status — customer can cancel', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ status: 'cancelled' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
  });

  test('PATCH /api/orders/:id/status — invalid transition rejected', async () => {
    const res = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ status: 'shipped' });
    expect(res.status).toBe(422);
  });
});

describe('Health check', () => {
  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});