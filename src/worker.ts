import { parentPort } from "worker_threads";

interface WorkerMessage {
  type: string;
  data: any;
}

interface WorkerResult {
  result?: any;
  executionTime?: number;
}

/**
 * CPU-intensive task: Calculate fibonacci number
 * This is a naive implementation for demonstration purposes
 */
function fibonacci(n: number): number {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

/**
 * CPU-intensive task: Prime number calculation
 * Checks if a number is prime and counts primes up to n
 */
function countPrimesUpTo(n: number): number {
  let count = 0;
  for (let i = 2; i <= n; i++) {
    let isPrime = true;
    for (let j = 2; j < i; j++) {
      if (i % j === 0) {
        isPrime = false;
        break;
      }
    }
    if (isPrime) count++;
  }
  return count;
}

/**
 * CPU-intensive task: Complex calculation
 * Simulates heavy computation
 */
function complexCalculation(iterations: number): number {
  let result = 0;
  for (let i = 0; i < iterations; i++) {
    result += Math.sqrt(i) * Math.sin(i) * Math.cos(i);
  }
  return result;
}

/**
 * CPU-intensive task: Matrix multiplication (naive O(n^3))
 * Returns a checksum (sum of resulting matrix elements)
 */
function matrixMultiply(n: number): number {
  const A: Float64Array[] = new Array(n);
  const B: Float64Array[] = new Array(n);
  for (let i = 0; i < n; i++) {
    A[i] = new Float64Array(n);
    B[i] = new Float64Array(n);
    for (let j = 0; j < n; j++) {
      A[i][j] = Math.random();
      B[i][j] = Math.random();
    }
  }

  const C: Float64Array[] = new Array(n);
  for (let i = 0; i < n; i++) C[i] = new Float64Array(n);

  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const aik = A[i][k];
      for (let j = 0; j < n; j++) {
        C[i][j] += aik * B[k][j];
      }
    }
  }

  let checksum = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) checksum += C[i][j];
  }
  return checksum;
}

/**
 * CPU-intensive task: Trial division factorization (naive)
 * Returns the factors found (array)
 */
function factorize(n: number): number[] {
  const factors: number[] = [];
  let num = n;
  let d = 2;
  while (d * d <= num) {
    while (num % d === 0) {
      factors.push(d);
      num = Math.floor(num / d);
    }
    d += d === 2 ? 1 : 2; // skip even numbers after 2
  }
  if (num > 1) factors.push(num);
  return factors;
}

/**
 * CPU-intensive task: Mandelbrot set computation (sum of iteration counts)
 */
function mandelbrot(width: number, height: number, maxIter: number): number {
  let total = 0;
  const xmin = -2.5,
    xmax = 1.0,
    ymin = -1.0,
    ymax = 1.0;
  for (let iy = 0; iy < height; iy++) {
    const y0 = ymin + (iy / (height - 1)) * (ymax - ymin);
    for (let ix = 0; ix < width; ix++) {
      const x0 = xmin + (ix / (width - 1)) * (xmax - xmin);
      let x = 0,
        y = 0,
        iter = 0;
      while (x * x + y * y <= 4 && iter < maxIter) {
        const xt = x * x - y * y + x0;
        y = 2 * x * y + y0;
        x = xt;
        iter++;
      }
      total += iter;
    }
  }
  return total;
}

// Listen for messages from the main thread
if (parentPort) {
  parentPort.on("message", (message: WorkerMessage) => {
    const startTime = performance.now();
    let result: any;

    try {
      switch (message.type) {
        case "fibonacci":
          result = fibonacci(message.data);
          break;
        case "primes":
          result = countPrimesUpTo(message.data);
          break;
        case "complex":
          result = complexCalculation(message.data);
          break;
        case "matrix":
          result = matrixMultiply(Number(message.data?.size ?? message.data));
          break;
        case "factor":
          result = factorize(Number(message.data?.n ?? message.data));
          break;
        case "mandelbrot": {
          const w = Number(message.data?.width ?? 800);
          const h = Number(message.data?.height ?? 800);
          const m = Number(message.data?.maxIter ?? 1000);
          result = mandelbrot(w, h, m);
          break;
        }
        default:
          throw new Error(`Unknown task type: ${message.type}`);
      }

      const executionTime = performance.now() - startTime;

      const response: WorkerResult = {
        result,
        executionTime,
      };

      parentPort?.postMessage(response);
    } catch (error) {
      parentPort?.postMessage({
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });
}
