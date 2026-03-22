import morgan from 'morgan';

const requestLogger = morgan('combined', {
  skip: () => process.env.NODE_ENV === 'test',
});

export default requestLogger;
