/** Owns cleanup callbacks for scene resources created during one composition lifetime. */
export class ResourceScope {
  private cleanups: Array<() => void> = [];
  private disposed = false;

  add<T>(resource: T, cleanup: (resource: T) => void): T {
    if (this.disposed) {
      cleanup(resource);
      throw new Error('Cannot register a resource after ResourceScope has been disposed.');
    }
    this.cleanups.push(() => cleanup(resource));
    return resource;
  }

  defer(cleanup: () => void): void {
    if (this.disposed) {
      cleanup();
      return;
    }
    this.cleanups.push(cleanup);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (let index = this.cleanups.length - 1; index >= 0; index -= 1) {
      this.cleanups[index]?.();
    }
    this.cleanups = [];
  }
}
