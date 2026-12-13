import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const SAFE_PARAM_REGEX = /^[a-zA-Z0-9_-]{1,100}$/;

@Injectable()
export class SafeParamPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (typeof value !== 'string' || !SAFE_PARAM_REGEX.test(value)) {
      throw new BadRequestException({ error: 'Invalid route parameter' });
    }
    return value;
  }
}
