import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): unknown {
    setTimeout(() => {}, 2000);

    return {
      status: 200,
      data: [
        {
          title: 'test title',
          body: 'test body',
          createdAt: new Date(),
        },
      ],
    };
  }
}
