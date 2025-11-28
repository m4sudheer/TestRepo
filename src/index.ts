import { Worker } from "worker_threads";
import path from "path";
import { fileURLToPath } from "url";
import { insertTask } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface TaskMessage {
  type: string;
  data: any;
}

interface TaskResult {
  result?: any;
  executionTime?: number;
  error?: string;
}

/**
 * Run a task in a worker thread
 * @param taskType - Type of task: 'fibonacci', 'primes', or 'complex'
 * @param data - Input data for the task
 */
function runWorkerTask(
  taskType: string,
  data: any
): Promise<TaskResult> {
  return new Promise((resolve, reject) => {
    // Create worker thread pointing to the compiled worker.js in dist
    const worker = new Worker(
      path.join(__dirname, "../dist/worker.js"),
      {
        // Use ES module format
      }
    );

    // Set timeout to prevent hanging
    const timeout = setTimeout(() => {
      worker.terminate();
      reject(new Error("Worker task timed out after 30 seconds"));
    }, 30000);

    // Listen for result from worker
    worker.on("message", (result: TaskResult) => {
      clearTimeout(timeout);
      worker.terminate();
      resolve(result);
    });

    // Handle worker errors
    worker.on("error", reject);
    worker.on("exit", (code) => {
      if (code !== 0) {
        clearTimeout(timeout);
        reject(new Error(`Worker stopped with exit code ${code}`));
      }
    });

    // Send task to worker
    const message: TaskMessage = {
      type: taskType,
      data,
    };
    worker.postMessage(message);
  });
}

/**
 * Main application
 */
async function main(): Promise<void> {
  console.log("🚀 Starting CPU-intensive tasks with Worker Threads\n");

  try {
    // Task 1: Calculate Fibonacci
    console.log("Task 1: Calculating Fibonacci(40)");
    console.log("⏳ Processing...");
    const fibResult = await runWorkerTask("fibonacci", 40);
    if (fibResult.error) {
      console.error(`❌ Error: ${fibResult.error}`);
    } else {
      console.log(`✅ Result: ${fibResult.result}`);
      console.log(
        `⏱️  Execution time: ${fibResult.executionTime?.toFixed(2)} ms\n`
      );
      // Persist to local DB
      try {
        await insertTask('fibonacci', { n: 40 }, fibResult.result, fibResult.executionTime);
      } catch (err) {
        console.warn('Failed to persist fibonacci result:', err);
      }
    }

    // Task 2: Count primes
    console.log("Task 2: Counting prime numbers up to 50000");
    console.log("⏳ Processing...");
    const primeResult = await runWorkerTask("primes", 50000);
    if (primeResult.error) {
      console.error(`❌ Error: ${primeResult.error}`);
    } else {
      console.log(`✅ Found ${primeResult.result} prime numbers`);
      console.log(
        `⏱️  Execution time: ${primeResult.executionTime?.toFixed(2)} ms\n`
      );
      try {
        await insertTask('primes', { upTo: 50000 }, primeResult.result, primeResult.executionTime);
      } catch (err) {
        console.warn('Failed to persist primes result:', err);
      }
    }

    // Task 3: Complex calculation
    console.log("Task 3: Complex mathematical calculation (1 million iterations)");
    console.log("⏳ Processing...");
    const complexResult = await runWorkerTask("complex", 1000000);
    if (complexResult.error) {
      console.error(`❌ Error: ${complexResult.error}`);
    } else {
      console.log(`✅ Result: ${complexResult.result?.toFixed(2)}`);
      console.log(
        `⏱️  Execution time: ${complexResult.executionTime?.toFixed(2)} ms\n`
      );
      try {
        await insertTask('complex', { iterations: 1000000 }, complexResult.result, complexResult.executionTime);
      } catch (err) {
        console.warn('Failed to persist complex result:', err);
      }
    }

    // Task 4: Run multiple tasks in parallel
    console.log(
      "Task 4: Running multiple tasks in parallel (4 fibonacci calculations)"
    );
    console.log("⏳ Processing...");
    const startTime = performance.now();
    const parallelResults = await Promise.all([
      runWorkerTask("fibonacci", 35),
      runWorkerTask("fibonacci", 35),
      runWorkerTask("fibonacci", 35),
      runWorkerTask("fibonacci", 35),
    ]);
    const totalTime = performance.now() - startTime;

    for (let index = 0; index < parallelResults.length; index++) {
      const result = parallelResults[index];
      if (result.error) {
        console.error(`  ❌ Task ${index + 1} Error: ${result.error}`);
      } else {
        console.log(
          `  ✅ Task ${index + 1}: Result = ${result.result}, Time = ${result.executionTime?.toFixed(2)} ms`
        );
        try {
          await insertTask('fibonacci', { n: 35 }, result.result, result.executionTime);
        } catch (err) {
          console.warn('Failed to persist parallel fibonacci result:', err);
        }
      }
    }
    console.log(`⏱️  Total time for 4 parallel tasks: ${totalTime.toFixed(2)} ms\n`);

    // Task 5: Matrix multiplication (very CPU heavy)
    console.log("Task 5: Matrix multiplication (size 250 x 250)");
    console.log("⏳ Processing...");
    const matrixResult = await runWorkerTask("matrix", { size: 250 });
    if (matrixResult.error) {
      console.error(`❌ Error: ${matrixResult.error}`);
    } else {
      console.log(`✅ Matrix checksum: ${matrixResult.result}`);
      console.log(
        `⏱️  Execution time: ${matrixResult.executionTime?.toFixed(2)} ms\n`
      );
      try {
        await insertTask('matrix', { size: 250 }, matrixResult.result, matrixResult.executionTime);
      } catch (err) {
        console.warn('Failed to persist matrix result:', err);
      }
    }

    // Task 6: Factorization (naive trial division)
    console.log("Task 6: Factorization of 9999999967 (naive)");
    console.log("⏳ Processing...");
    const factorResult = await runWorkerTask("factor", { n: 9999999967 });
    if (factorResult.error) {
      console.error(`❌ Error: ${factorResult.error}`);
    } else {
      console.log(`✅ Factors: ${JSON.stringify(factorResult.result)}`);
      console.log(
        `⏱️  Execution time: ${factorResult.executionTime?.toFixed(2)} ms\n`
      );
      try {
        await insertTask('factor', { n: 9999999967 }, factorResult.result, factorResult.executionTime);
      } catch (err) {
        console.warn('Failed to persist factor result:', err);
      }
    }

    // Task 7: Mandelbrot set (compute-heavy)
    console.log("Task 7: Mandelbrot (800x600, maxIter=1000)");
    console.log("⏳ Processing...");
    const mandelResult = await runWorkerTask("mandelbrot", {
      width: 800,
      height: 600,
      maxIter: 1000,
    });
    if (mandelResult.error) {
      console.error(`❌ Error: ${mandelResult.error}`);
    } else {
      console.log(`✅ Mandelbrot total iterations: ${mandelResult.result}`);
      console.log(
        `⏱️  Execution time: ${mandelResult.executionTime?.toFixed(2)} ms\n`
      );
      try {
        await insertTask('mandelbrot', { width: 800, height: 600, maxIter: 1000 }, mandelResult.result, mandelResult.executionTime);
      } catch (err) {
        console.warn('Failed to persist mandelbrot result:', err);
      }
    }

    console.log("✨ All tasks completed successfully!");
  } catch (error) {
    console.error("Error running tasks:", error);
    process.exit(1);
  }
}

// Run the application
main();
