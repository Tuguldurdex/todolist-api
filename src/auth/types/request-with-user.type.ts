import { Request } from 'express';
import { JwtPayload } from '../jwt.strategy'; // <- './jwt.strategy' биш, '../jwt.strategy'

export interface RequestWithUser extends Request {
  user: JwtPayload;
}
