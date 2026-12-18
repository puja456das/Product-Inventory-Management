// const jsonServer = require('json-server');
// const jwt = require('jsonwebtoken');

// const app = jsonServer.create();
// const router = jsonServer.router('db.json');
// const middlewares = jsonServer.defaults();
// const secret = process.env.JWT_SECRET || 'stockpilot-dev-secret';

// app.use(middlewares);
// app.use(jsonServer.bodyParser);

// app.post('/api/auth/login', (req, res) => {
//   const { email, password } = req.body;
//   const user = router.db.get('users').find({ email, password }).value();

//   if (!user) return res.status(401).json({ message: 'Invalid email or password' });

//   const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, secret, { expiresIn: '8h' });
//   return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
// });

// app.post('/api/products', (req, res) => {
//   const name = String(req.body.name || '').trim();
//   const sku = String(req.body.sku || '').trim();
//   const price = Number(req.body.price);
//   const quantity = Number(req.body.quantity);
//   if (!name || !sku) return res.status(400).json({ message: 'Product name and SKU are required' });
//   if (!Number.isFinite(price) || price <= 0) return res.status(400).json({ message: 'Price must be greater than zero' });
//   if (!Number.isFinite(quantity) || quantity < 0) return res.status(400).json({ message: 'Quantity cannot be negative' });
//   if (router.db.get('products').find({ sku }).value()) return res.status(409).json({ message: 'SKU must be unique' });

//   const product = {
//     ...req.body,
//     id: req.body.id || `PRD${Date.now()}`,
//     name,
//     sku,
//     price,
//     quantity,
//     status: req.body.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
//   };
//   router.db.get('products').push(product).write();
//   if (!router.db.get('inventory').find({ productId: product.id }).value()) {
//     router.db.get('inventory').push({
//       id: `INV${Date.now()}`,
//       productId: product.id,
//       sku: product.sku,
//       quantity: Number(product.quantity || 0),
//       type: 'INITIAL',
//     }).write();
//   }
//   return res.status(201).json(product);
// });

// app.post('/api/inventory/adjust', (req, res) => {
//   const { productId, quantity, type = 'ADJUSTMENT', note = '', reason = '' } = req.body;
//   const requestedQuantity = Number(quantity);
//   if (!productId || !Number.isFinite(requestedQuantity) || requestedQuantity === 0) {
//     return res.status(400).json({ message: 'Product and a non-zero quantity are required' });
//   }

//   let inventory = router.db.get('inventory').find({ productId }).value();
//   const product = router.db.get('products').find({ id: productId }).value()
//     || router.db.get('products').find({ _id: productId }).value();
//   if (!product) return res.status(404).json({ message: 'Product not found' });

//   if (!inventory) {
//     inventory = {
//       id: `INV${Date.now()}`,
//       productId: product.id || product._id,
//       sku: product.sku,
//       quantity: Number(product.quantity || 0),
//       type: 'INITIAL',
//     };
//     router.db.get('inventory').push(inventory).write();
//   }

//   const movementType = String(type).toUpperCase();
//   const change = movementType === 'OUT' || requestedQuantity < 0
//     ? -Math.abs(requestedQuantity)
//     : Math.abs(requestedQuantity);

//   const nextQuantity = Number(inventory.quantity) + change;
//   if (nextQuantity < 0) return res.status(400).json({ message: 'Stock quantity cannot be negative' });

//   router.db.get('inventory').find({ productId }).assign({ quantity: nextQuantity }).write();
//   const productRecord = router.db.get('products').find({ id: productId }).value()
//     ? router.db.get('products').find({ id: productId })
//     : router.db.get('products').find({ _id: productId });
//   productRecord.assign({ quantity: nextQuantity }).write();

//   const movement = {
//     id: `MOV${Date.now()}`,
//     productId,
//     sku: product.sku,
//     productName: product.name,
//     quantity: change,
//     type: change > 0 ? 'IN' : 'OUT',
//     note: note || reason,
//     reason: reason || note,
//     createdAt: new Date().toISOString(),
//   };
//   router.db.get('movements').push(movement).write();
//   return res.status(201).json({ inventory: { ...inventory, quantity: nextQuantity }, movement });
// });

// app.use(jsonServer.rewriter({ '/api/*': '/$1' }));
// app.use(router);

// router.db.get('products').value().forEach((product) => {
//   const productId = product.id || product._id;
//   if (productId && !router.db.get('inventory').find({ productId }).value()) {
//     router.db.get('inventory').push({
//       id: `INV${Date.now()}${String(productId).slice(-4)}`,
//       productId,
//       sku: product.sku,
//       quantity: Number(product.quantity || 0),
//       type: 'INITIAL',
//     }).write();
//   }
// });

// const port = Number(process.env.PORT || 5000);
// app.listen(port, '0.0.0.0', () => console.log(`StockPilot API listening on port ${port}`));

const jsonServer = require('json-server');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

const secret = process.env.JWT_SECRET || 'stockpilot-dev-secret';

// ========================================
// 1. CORS CONFIGURATION - WEB + MOBILE
// ========================================

app.use(cors({
  origin: '*',
  methods: [
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS'
  ],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Accept'
  ],
  optionsSuccessStatus: 204
}));

// Handle preflight requests
app.options('*', cors());

// ========================================
// 2. BODY PARSER & MIDDLEWARE
// ========================================

app.use(middlewares);
app.use(jsonServer.bodyParser);

// ========================================
// 3. AUTH LOGIN API
// ========================================

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  const user = router.db
    .get('users')
    .find({ email, password })
    .value();

  if (!user) {
    return res.status(401).json({
      message: 'Invalid email or password'
    });
  }

  const token = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role
    },
    secret,
    { expiresIn: '8h' }
  );

  return res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

// ========================================
// 4. CREATE PRODUCT API
// ========================================

app.post('/api/products', (req, res) => {
  const name = String(req.body.name || '').trim();
  const sku = String(req.body.sku || '').trim();
  const price = Number(req.body.price);
  const quantity = Number(req.body.quantity);

  if (!name || !sku) {
    return res.status(400).json({
      message: 'Product name and SKU are required'
    });
  }

  if (!Number.isFinite(price) || price <= 0) {
    return res.status(400).json({
      message: 'Price must be greater than zero'
    });
  }

  if (!Number.isFinite(quantity) || quantity < 0) {
    return res.status(400).json({
      message: 'Quantity cannot be negative'
    });
  }

  if (router.db.get('products').find({ sku }).value()) {
    return res.status(409).json({
      message: 'SKU must be unique'
    });
  }

  const product = {
    ...req.body,
    id: req.body.id || `PRD${Date.now()}`,
    name,
    sku,
    price,
    quantity,
    status: req.body.status === 'INACTIVE'
      ? 'INACTIVE'
      : 'ACTIVE',
  };

  router.db.get('products').push(product).write();

  if (!router.db.get('inventory')
    .find({ productId: product.id }).value()) {

    router.db.get('inventory').push({
      id: `INV${Date.now()}`,
      productId: product.id,
      sku: product.sku,
      quantity: product.quantity,
      type: 'INITIAL',
    }).write();
  }

  return res.status(201).json(product);
});

// ========================================
// 5. INVENTORY ADJUSTMENT API
// ========================================

app.post('/api/inventory/adjust', (req, res) => {
  const {
    productId,
    quantity,
    type = 'ADJUSTMENT',
    note = '',
    reason = ''
  } = req.body;

  const requestedQuantity = Number(quantity);

  if (
    !productId ||
    !Number.isFinite(requestedQuantity) ||
    requestedQuantity === 0
  ) {
    return res.status(400).json({
      message: 'Product and a non-zero quantity are required'
    });
  }

  let inventory = router.db
    .get('inventory')
    .find({ productId })
    .value();

  const product =
    router.db.get('products').find({ id: productId }).value() ||
    router.db.get('products').find({ _id: productId }).value();

  if (!product) {
    return res.status(404).json({
      message: 'Product not found'
    });
  }

  if (!inventory) {
    inventory = {
      id: `INV${Date.now()}`,
      productId: product.id || product._id,
      sku: product.sku,
      quantity: Number(product.quantity || 0),
      type: 'INITIAL',
    };

    router.db.get('inventory').push(inventory).write();
  }

  const movementType = String(type).toUpperCase();

  const change =
    movementType === 'OUT' || requestedQuantity < 0
      ? -Math.abs(requestedQuantity)
      : Math.abs(requestedQuantity);

  const nextQuantity = Number(inventory.quantity) + change;

  if (nextQuantity < 0) {
    return res.status(400).json({
      message: 'Stock quantity cannot be negative'
    });
  }

  router.db
    .get('inventory')
    .find({ productId })
    .assign({ quantity: nextQuantity })
    .write();

  const productRecord = router.db
    .get('products')
    .find({ id: productId }).value()
      ? router.db.get('products').find({ id: productId })
      : router.db.get('products').find({ _id: productId });

  productRecord.assign({
    quantity: nextQuantity
  }).write();

  const movement = {
    id: `MOV${Date.now()}`,
    productId,
    sku: product.sku,
    productName: product.name,
    quantity: change,
    type: change > 0 ? 'IN' : 'OUT',
    note: note || reason,
    reason: reason || note,
    createdAt: new Date().toISOString(),
  };

  router.db.get('movements').push(movement).write();

  return res.status(201).json({
    inventory: {
      ...inventory,
      quantity: nextQuantity
    },
    movement
  });
});

// ========================================
// 6. API ROUTE REWRITER
// ========================================

app.use(jsonServer.rewriter({
  '/api/*': '/$1'
}));

// ========================================
// 7. JSON SERVER ROUTER
// ========================================

app.use(router);

// ========================================
// 8. INITIAL INVENTORY SETUP
// ========================================

router.db.get('products').value().forEach((product) => {
  const productId = product.id || product._id;

  if (
    productId &&
    !router.db.get('inventory')
      .find({ productId })
      .value()
  ) {
    router.db.get('inventory').push({
      id: `INV${Date.now()}${String(productId).slice(-4)}`,
      productId,
      sku: product.sku,
      quantity: Number(product.quantity || 0),
      type: 'INITIAL',
    }).write();
  }
});

// ========================================
// 9. SERVER START
// ========================================

const port = Number(process.env.PORT || 5000);

app.listen(port, '0.0.0.0', () => {
  console.log('================================');
  console.log('StockPilot API Server Started');
  console.log(`Port: ${port}`);
  console.log('Web + Mobile API Enabled');
  console.log('CORS: All Origins Allowed');
  console.log('================================');
});
