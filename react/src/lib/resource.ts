import { use } from 'react';

/**
 * A lazily loaded value shared by route loaders and components. Route loaders await
 * `load()` so navigation only commits once the data is ready; components then read the
 * cached value synchronously, which keeps exiting pages renderable during transitions.
 */
export interface Resource<T> {
  load(): Promise<T>;
  peek(): T | undefined;
}

export function createResource<T>(loader: () => Promise<T>): Resource<T> {
  let promise: Promise<T> | undefined;
  let value: T | undefined;
  return {
    load() {
      promise ??= loader().then(
        (result) => (value = result),
        (error: unknown) => {
          promise = undefined;
          throw error;
        }
      );
      return promise;
    },
    peek: () => value
  };
}

export function useResource<T>(resource: Resource<T>): T {
  return resource.peek() ?? use(resource.load());
}
