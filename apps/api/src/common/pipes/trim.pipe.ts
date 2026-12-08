/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { type ArgumentMetadata, Injectable, type PipeTransform } from '@nestjs/common';

/* -------------------------------------------------------------------------- */
/*                                    Pipe                                    */
/* -------------------------------------------------------------------------- */

/** Recursively trims body strings before validation. */
@Injectable()
export class TrimPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata) {
    return metadata.type === 'body' ? this.trim(value) : value;
  }

  private trim(value: unknown): unknown {
    if (typeof value === 'string') return value.trim();
    if (Array.isArray(value)) return value.map((v) => this.trim(v));
    if (value && typeof value === 'object' && value.constructor === Object) {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, this.trim(v)]));
    }
    return value;
  }
}
