/**
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

import * as supersetCore from '@apache-superset/core';
import { notification } from 'antd';

export type ToastSeverity = 'info' | 'success' | 'warning' | 'error';

export interface ToastOptions {
  /** Milliseconds before the toast closes; omit for the host's default. */
  duration?: number;
}

/** The host `toasts` default (apache/superset#46014), for every severity. */
const HOST_DEFAULT_DURATION_MS = 8000;

type AddToast = (text: string, options?: ToastOptions) => string;

/**
 * The host's `toasts` namespace (apache/superset#46014). Typed locally, not
 * imported, so this builds against an `@apache-superset/core` with or
 * without it.
 */
interface HostToasts {
  addInfoToast: AddToast;
  addSuccessToast: AddToast;
  addWarningToast: AddToast;
  addDangerToast: AddToast;
}

/**
 * Read on every call rather than once at import: the extension's
 * `@apache-superset/core` is the host's `window.superset`, and a host
 * without the namespace just has no `toasts` key on it.
 */
const getHostToasts = (): HostToasts | undefined =>
  (supersetCore as unknown as { toasts?: HostToasts }).toasts;

/**
 * Shows a toast through Superset's own toast stack when the host has the
 * `toasts` namespace, and through antd's `notification` otherwise, so the
 * extension still reports something on a host that predates it.
 */
export function showToast(
  severity: ToastSeverity,
  message: string,
  options?: ToastOptions,
): void {
  const host = getHostToasts();
  if (host) {
    const add: Record<ToastSeverity, AddToast> = {
      info: host.addInfoToast,
      success: host.addSuccessToast,
      warning: host.addWarningToast,
      error: host.addDangerToast,
    };
    // No options at all when there's no duration, so the host's default
    // applies rather than an explicit `duration: undefined`.
    if (options?.duration != null) {
      add[severity](message, { duration: options.duration });
    } else {
      add[severity](message);
    }
    return;
  }
  notification[severity]({
    title: message,
    // antd takes seconds. Without a duration, use the host's 8 s rather than
    // antd's 4.5 s, so a toast lasts as long on either path.
    duration: (options?.duration ?? HOST_DEFAULT_DURATION_MS) / 1000,
  });
}
