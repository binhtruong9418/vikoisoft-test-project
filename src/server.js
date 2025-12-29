import express from 'express';
import cors from 'cors';

import orderRoutes from './routes/orders.js';
import reportRoutes from './routes/report.js';
import notificationRoutes from './routes/notification.js';
import mockRoutes from './routes/mock.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', orderRoutes);
app.use('/api', reportRoutes);
app.use('/api', notificationRoutes);
app.use('/mock', mockRoutes);

app.get('/', (_, res) => {
    res.json({
        message: 'It\'s working!'
    })
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.use((req, res) => {
    res.status(404).json({ error: 'API not found' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

export default app;