import type { ComponentProps } from "react";
import type { RuntimeProvider } from "@moyarich/moyaforge-ui/components/RuntimeProvider";
import { getQuickJS } from "quickjs-emscripten";
import { transform } from "sucrase";
import librarySource from "virtual:css-custom-properties-example-module";

type Runtime = NonNullable<
  ComponentProps<typeof RuntimeProvider>["runtimes"]
>[number];

// Run edited examples in an isolated VM, with only the bundled library available.
export const exampleRuntime: Runtime = {
  languages: ["typescript", "ts", "javascript", "js"],
  async run({ file, signal, emit }) {
    const QuickJS = await getQuickJS();
    signal.throwIfAborted();
    const runtime = QuickJS.newRuntime();
    runtime.setMemoryLimit(32 * 1024 * 1024);
    runtime.setMaxStackSize(512 * 1024);
    const deadline = Date.now() + 1000;
    runtime.setInterruptHandler(() => signal.aborted || Date.now() >= deadline);
    runtime.setModuleLoader((name) => {
      if (name === "@moyarich/css-custom-properties") return librarySource;
      throw new Error(`Unsupported import: ${name}`);
    });
    const vm = runtime.newContext();
    let count = 0;
    try {
      const consoleObject = vm.newObject();
      try {
        for (const method of [
          "log",
          "info",
          "warn",
          "error",
          "debug",
        ] as const) {
          const log = vm.newFunction(method, (...args) => {
            if (++count <= 500)
              emit({ method, data: args.map((arg) => vm.dump(arg)) });
          });
          try {
            vm.setProp(consoleObject, method, log);
          } finally {
            log.dispose();
          }
        }
        vm.setProp(vm.global, "console", consoleObject);
      } finally {
        consoleObject.dispose();
      }
      const source = transform(file.value, {
        transforms: ["typescript"],
        disableESTransforms: true,
        filePath: file.name,
      }).code;
      const result = vm.evalCode(source, file.name, { type: "module" });
      if (result.error) {
        try {
          throw new Error(
            String(vm.dump(result.error)?.message ?? vm.dump(result.error)),
          );
        } finally {
          result.error.dispose();
        }
      }
      result.value.dispose();
      const jobs = runtime.executePendingJobs(1000);
      if (jobs.error) {
        try {
          throw new Error(
            String(vm.dump(jobs.error)?.message ?? vm.dump(jobs.error)),
          );
        } finally {
          jobs.error.dispose();
        }
      }
      signal.throwIfAborted();
      if (Date.now() >= deadline)
        throw new Error("Execution time limit exceeded");
    } finally {
      vm.dispose();
      runtime.dispose();
    }
  },
};
