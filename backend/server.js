require('dotenv').config();
const express = require('express'), cors = require('cors'), mongoose = require('mongoose');
const { notFound, errorHandler } = require('./middleware/errors');
require('./listeners/reminderListener');

const app = express();
app.use(require('./middleware/requestLogger'));
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/doctors', require('./routes/doctors'));
app.use('/api/v1/appointments', require('./routes/appointments'));
app.use(notFound);
app.use(errorHandler);

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('API running')))
  .catch(e => { console.error(e.message); process.exit(1); });
