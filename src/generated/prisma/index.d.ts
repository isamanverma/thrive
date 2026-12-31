
/**
 * Client
**/

import * as runtime from './runtime/library.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model User
 * 
 */
export type User = $Result.DefaultSelection<Prisma.$UserPayload>
/**
 * Model ExercisePlan
 * 
 */
export type ExercisePlan = $Result.DefaultSelection<Prisma.$ExercisePlanPayload>
/**
 * Model ExercisePlanItem
 * 
 */
export type ExercisePlanItem = $Result.DefaultSelection<Prisma.$ExercisePlanItemPayload>
/**
 * Model ExerciseCompletion
 * 
 */
export type ExerciseCompletion = $Result.DefaultSelection<Prisma.$ExerciseCompletionPayload>
/**
 * Model ExerciseActivity
 * 
 */
export type ExerciseActivity = $Result.DefaultSelection<Prisma.$ExerciseActivityPayload>
/**
 * Model MealEntry
 * 
 */
export type MealEntry = $Result.DefaultSelection<Prisma.$MealEntryPayload>
/**
 * Model UserPreference
 * 
 */
export type UserPreference = $Result.DefaultSelection<Prisma.$UserPreferencePayload>
/**
 * Model Progress
 * 
 */
export type Progress = $Result.DefaultSelection<Prisma.$ProgressPayload>
/**
 * Model Notification
 * 
 */
export type Notification = $Result.DefaultSelection<Prisma.$NotificationPayload>
/**
 * Model EmailLog
 * 
 */
export type EmailLog = $Result.DefaultSelection<Prisma.$EmailLogPayload>
/**
 * Model AppLog
 * 
 */
export type AppLog = $Result.DefaultSelection<Prisma.$AppLogPayload>

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more Users
 * const users = await prisma.user.findMany()
 * ```
 *
 *
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  const U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   *
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more Users
   * const users = await prisma.user.findMany()
   * ```
   *
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>


  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<ClientOptions>, ExtArgs, $Utils.Call<Prisma.TypeMapCb<ClientOptions>, {
    extArgs: ExtArgs
  }>>

      /**
   * `prisma.user`: Exposes CRUD operations for the **User** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Users
    * const users = await prisma.user.findMany()
    * ```
    */
  get user(): Prisma.UserDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.exercisePlan`: Exposes CRUD operations for the **ExercisePlan** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ExercisePlans
    * const exercisePlans = await prisma.exercisePlan.findMany()
    * ```
    */
  get exercisePlan(): Prisma.ExercisePlanDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.exercisePlanItem`: Exposes CRUD operations for the **ExercisePlanItem** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ExercisePlanItems
    * const exercisePlanItems = await prisma.exercisePlanItem.findMany()
    * ```
    */
  get exercisePlanItem(): Prisma.ExercisePlanItemDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.exerciseCompletion`: Exposes CRUD operations for the **ExerciseCompletion** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ExerciseCompletions
    * const exerciseCompletions = await prisma.exerciseCompletion.findMany()
    * ```
    */
  get exerciseCompletion(): Prisma.ExerciseCompletionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.exerciseActivity`: Exposes CRUD operations for the **ExerciseActivity** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ExerciseActivities
    * const exerciseActivities = await prisma.exerciseActivity.findMany()
    * ```
    */
  get exerciseActivity(): Prisma.ExerciseActivityDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.mealEntry`: Exposes CRUD operations for the **MealEntry** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more MealEntries
    * const mealEntries = await prisma.mealEntry.findMany()
    * ```
    */
  get mealEntry(): Prisma.MealEntryDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.userPreference`: Exposes CRUD operations for the **UserPreference** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more UserPreferences
    * const userPreferences = await prisma.userPreference.findMany()
    * ```
    */
  get userPreference(): Prisma.UserPreferenceDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.progress`: Exposes CRUD operations for the **Progress** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Progresses
    * const progresses = await prisma.progress.findMany()
    * ```
    */
  get progress(): Prisma.ProgressDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.notification`: Exposes CRUD operations for the **Notification** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Notifications
    * const notifications = await prisma.notification.findMany()
    * ```
    */
  get notification(): Prisma.NotificationDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.emailLog`: Exposes CRUD operations for the **EmailLog** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more EmailLogs
    * const emailLogs = await prisma.emailLog.findMany()
    * ```
    */
  get emailLog(): Prisma.EmailLogDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.appLog`: Exposes CRUD operations for the **AppLog** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more AppLogs
    * const appLogs = await prisma.appLog.findMany()
    * ```
    */
  get appLog(): Prisma.AppLogDelegate<ExtArgs, ClientOptions>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
   * Metrics
   */
  export type Metrics = runtime.Metrics
  export type Metric<T> = runtime.Metric<T>
  export type MetricHistogram = runtime.MetricHistogram
  export type MetricHistogramBucket = runtime.MetricHistogramBucket

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 6.15.0
   * Query Engine version: 85179d7826409ee107a6ba334b5e305ae3fba9fb
   */
  export type PrismaVersion = {
    client: string
  }

  export const prismaVersion: PrismaVersion

  /**
   * Utility Types
   */


  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? P : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    User: 'User',
    ExercisePlan: 'ExercisePlan',
    ExercisePlanItem: 'ExercisePlanItem',
    ExerciseCompletion: 'ExerciseCompletion',
    ExerciseActivity: 'ExerciseActivity',
    MealEntry: 'MealEntry',
    UserPreference: 'UserPreference',
    Progress: 'Progress',
    Notification: 'Notification',
    EmailLog: 'EmailLog',
    AppLog: 'AppLog'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]


  export type Datasources = {
    db?: Datasource
  }

  interface TypeMapCb<ClientOptions = {}> extends $Utils.Fn<{extArgs: $Extensions.InternalArgs }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], ClientOptions extends { omit: infer OmitOptions } ? OmitOptions : {}>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
      omit: GlobalOmitOptions
    }
    meta: {
      modelProps: "user" | "exercisePlan" | "exercisePlanItem" | "exerciseCompletion" | "exerciseActivity" | "mealEntry" | "userPreference" | "progress" | "notification" | "emailLog" | "appLog"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      User: {
        payload: Prisma.$UserPayload<ExtArgs>
        fields: Prisma.UserFieldRefs
        operations: {
          findUnique: {
            args: Prisma.UserFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.UserFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findFirst: {
            args: Prisma.UserFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.UserFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findMany: {
            args: Prisma.UserFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          create: {
            args: Prisma.UserCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          createMany: {
            args: Prisma.UserCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.UserCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          delete: {
            args: Prisma.UserDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          update: {
            args: Prisma.UserUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          deleteMany: {
            args: Prisma.UserDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.UserUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.UserUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          upsert: {
            args: Prisma.UserUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          aggregate: {
            args: Prisma.UserAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUser>
          }
          groupBy: {
            args: Prisma.UserGroupByArgs<ExtArgs>
            result: $Utils.Optional<UserGroupByOutputType>[]
          }
          count: {
            args: Prisma.UserCountArgs<ExtArgs>
            result: $Utils.Optional<UserCountAggregateOutputType> | number
          }
        }
      }
      ExercisePlan: {
        payload: Prisma.$ExercisePlanPayload<ExtArgs>
        fields: Prisma.ExercisePlanFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ExercisePlanFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ExercisePlanFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload>
          }
          findFirst: {
            args: Prisma.ExercisePlanFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ExercisePlanFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload>
          }
          findMany: {
            args: Prisma.ExercisePlanFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload>[]
          }
          create: {
            args: Prisma.ExercisePlanCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload>
          }
          createMany: {
            args: Prisma.ExercisePlanCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ExercisePlanCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload>[]
          }
          delete: {
            args: Prisma.ExercisePlanDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload>
          }
          update: {
            args: Prisma.ExercisePlanUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload>
          }
          deleteMany: {
            args: Prisma.ExercisePlanDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ExercisePlanUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ExercisePlanUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload>[]
          }
          upsert: {
            args: Prisma.ExercisePlanUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanPayload>
          }
          aggregate: {
            args: Prisma.ExercisePlanAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateExercisePlan>
          }
          groupBy: {
            args: Prisma.ExercisePlanGroupByArgs<ExtArgs>
            result: $Utils.Optional<ExercisePlanGroupByOutputType>[]
          }
          count: {
            args: Prisma.ExercisePlanCountArgs<ExtArgs>
            result: $Utils.Optional<ExercisePlanCountAggregateOutputType> | number
          }
        }
      }
      ExercisePlanItem: {
        payload: Prisma.$ExercisePlanItemPayload<ExtArgs>
        fields: Prisma.ExercisePlanItemFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ExercisePlanItemFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ExercisePlanItemFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload>
          }
          findFirst: {
            args: Prisma.ExercisePlanItemFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ExercisePlanItemFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload>
          }
          findMany: {
            args: Prisma.ExercisePlanItemFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload>[]
          }
          create: {
            args: Prisma.ExercisePlanItemCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload>
          }
          createMany: {
            args: Prisma.ExercisePlanItemCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ExercisePlanItemCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload>[]
          }
          delete: {
            args: Prisma.ExercisePlanItemDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload>
          }
          update: {
            args: Prisma.ExercisePlanItemUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload>
          }
          deleteMany: {
            args: Prisma.ExercisePlanItemDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ExercisePlanItemUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ExercisePlanItemUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload>[]
          }
          upsert: {
            args: Prisma.ExercisePlanItemUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExercisePlanItemPayload>
          }
          aggregate: {
            args: Prisma.ExercisePlanItemAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateExercisePlanItem>
          }
          groupBy: {
            args: Prisma.ExercisePlanItemGroupByArgs<ExtArgs>
            result: $Utils.Optional<ExercisePlanItemGroupByOutputType>[]
          }
          count: {
            args: Prisma.ExercisePlanItemCountArgs<ExtArgs>
            result: $Utils.Optional<ExercisePlanItemCountAggregateOutputType> | number
          }
        }
      }
      ExerciseCompletion: {
        payload: Prisma.$ExerciseCompletionPayload<ExtArgs>
        fields: Prisma.ExerciseCompletionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ExerciseCompletionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ExerciseCompletionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload>
          }
          findFirst: {
            args: Prisma.ExerciseCompletionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ExerciseCompletionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload>
          }
          findMany: {
            args: Prisma.ExerciseCompletionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload>[]
          }
          create: {
            args: Prisma.ExerciseCompletionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload>
          }
          createMany: {
            args: Prisma.ExerciseCompletionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ExerciseCompletionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload>[]
          }
          delete: {
            args: Prisma.ExerciseCompletionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload>
          }
          update: {
            args: Prisma.ExerciseCompletionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload>
          }
          deleteMany: {
            args: Prisma.ExerciseCompletionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ExerciseCompletionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ExerciseCompletionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload>[]
          }
          upsert: {
            args: Prisma.ExerciseCompletionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseCompletionPayload>
          }
          aggregate: {
            args: Prisma.ExerciseCompletionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateExerciseCompletion>
          }
          groupBy: {
            args: Prisma.ExerciseCompletionGroupByArgs<ExtArgs>
            result: $Utils.Optional<ExerciseCompletionGroupByOutputType>[]
          }
          count: {
            args: Prisma.ExerciseCompletionCountArgs<ExtArgs>
            result: $Utils.Optional<ExerciseCompletionCountAggregateOutputType> | number
          }
        }
      }
      ExerciseActivity: {
        payload: Prisma.$ExerciseActivityPayload<ExtArgs>
        fields: Prisma.ExerciseActivityFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ExerciseActivityFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ExerciseActivityFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload>
          }
          findFirst: {
            args: Prisma.ExerciseActivityFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ExerciseActivityFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload>
          }
          findMany: {
            args: Prisma.ExerciseActivityFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload>[]
          }
          create: {
            args: Prisma.ExerciseActivityCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload>
          }
          createMany: {
            args: Prisma.ExerciseActivityCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ExerciseActivityCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload>[]
          }
          delete: {
            args: Prisma.ExerciseActivityDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload>
          }
          update: {
            args: Prisma.ExerciseActivityUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload>
          }
          deleteMany: {
            args: Prisma.ExerciseActivityDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ExerciseActivityUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ExerciseActivityUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload>[]
          }
          upsert: {
            args: Prisma.ExerciseActivityUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ExerciseActivityPayload>
          }
          aggregate: {
            args: Prisma.ExerciseActivityAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateExerciseActivity>
          }
          groupBy: {
            args: Prisma.ExerciseActivityGroupByArgs<ExtArgs>
            result: $Utils.Optional<ExerciseActivityGroupByOutputType>[]
          }
          count: {
            args: Prisma.ExerciseActivityCountArgs<ExtArgs>
            result: $Utils.Optional<ExerciseActivityCountAggregateOutputType> | number
          }
        }
      }
      MealEntry: {
        payload: Prisma.$MealEntryPayload<ExtArgs>
        fields: Prisma.MealEntryFieldRefs
        operations: {
          findUnique: {
            args: Prisma.MealEntryFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.MealEntryFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload>
          }
          findFirst: {
            args: Prisma.MealEntryFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.MealEntryFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload>
          }
          findMany: {
            args: Prisma.MealEntryFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload>[]
          }
          create: {
            args: Prisma.MealEntryCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload>
          }
          createMany: {
            args: Prisma.MealEntryCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.MealEntryCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload>[]
          }
          delete: {
            args: Prisma.MealEntryDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload>
          }
          update: {
            args: Prisma.MealEntryUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload>
          }
          deleteMany: {
            args: Prisma.MealEntryDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.MealEntryUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.MealEntryUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload>[]
          }
          upsert: {
            args: Prisma.MealEntryUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MealEntryPayload>
          }
          aggregate: {
            args: Prisma.MealEntryAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateMealEntry>
          }
          groupBy: {
            args: Prisma.MealEntryGroupByArgs<ExtArgs>
            result: $Utils.Optional<MealEntryGroupByOutputType>[]
          }
          count: {
            args: Prisma.MealEntryCountArgs<ExtArgs>
            result: $Utils.Optional<MealEntryCountAggregateOutputType> | number
          }
        }
      }
      UserPreference: {
        payload: Prisma.$UserPreferencePayload<ExtArgs>
        fields: Prisma.UserPreferenceFieldRefs
        operations: {
          findUnique: {
            args: Prisma.UserPreferenceFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.UserPreferenceFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>
          }
          findFirst: {
            args: Prisma.UserPreferenceFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.UserPreferenceFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>
          }
          findMany: {
            args: Prisma.UserPreferenceFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>[]
          }
          create: {
            args: Prisma.UserPreferenceCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>
          }
          createMany: {
            args: Prisma.UserPreferenceCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.UserPreferenceCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>[]
          }
          delete: {
            args: Prisma.UserPreferenceDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>
          }
          update: {
            args: Prisma.UserPreferenceUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>
          }
          deleteMany: {
            args: Prisma.UserPreferenceDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.UserPreferenceUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.UserPreferenceUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>[]
          }
          upsert: {
            args: Prisma.UserPreferenceUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPreferencePayload>
          }
          aggregate: {
            args: Prisma.UserPreferenceAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUserPreference>
          }
          groupBy: {
            args: Prisma.UserPreferenceGroupByArgs<ExtArgs>
            result: $Utils.Optional<UserPreferenceGroupByOutputType>[]
          }
          count: {
            args: Prisma.UserPreferenceCountArgs<ExtArgs>
            result: $Utils.Optional<UserPreferenceCountAggregateOutputType> | number
          }
        }
      }
      Progress: {
        payload: Prisma.$ProgressPayload<ExtArgs>
        fields: Prisma.ProgressFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ProgressFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ProgressFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload>
          }
          findFirst: {
            args: Prisma.ProgressFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ProgressFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload>
          }
          findMany: {
            args: Prisma.ProgressFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload>[]
          }
          create: {
            args: Prisma.ProgressCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload>
          }
          createMany: {
            args: Prisma.ProgressCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ProgressCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload>[]
          }
          delete: {
            args: Prisma.ProgressDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload>
          }
          update: {
            args: Prisma.ProgressUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload>
          }
          deleteMany: {
            args: Prisma.ProgressDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ProgressUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ProgressUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload>[]
          }
          upsert: {
            args: Prisma.ProgressUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProgressPayload>
          }
          aggregate: {
            args: Prisma.ProgressAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateProgress>
          }
          groupBy: {
            args: Prisma.ProgressGroupByArgs<ExtArgs>
            result: $Utils.Optional<ProgressGroupByOutputType>[]
          }
          count: {
            args: Prisma.ProgressCountArgs<ExtArgs>
            result: $Utils.Optional<ProgressCountAggregateOutputType> | number
          }
        }
      }
      Notification: {
        payload: Prisma.$NotificationPayload<ExtArgs>
        fields: Prisma.NotificationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.NotificationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.NotificationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          findFirst: {
            args: Prisma.NotificationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.NotificationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          findMany: {
            args: Prisma.NotificationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[]
          }
          create: {
            args: Prisma.NotificationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          createMany: {
            args: Prisma.NotificationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.NotificationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[]
          }
          delete: {
            args: Prisma.NotificationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          update: {
            args: Prisma.NotificationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          deleteMany: {
            args: Prisma.NotificationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.NotificationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.NotificationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>[]
          }
          upsert: {
            args: Prisma.NotificationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$NotificationPayload>
          }
          aggregate: {
            args: Prisma.NotificationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateNotification>
          }
          groupBy: {
            args: Prisma.NotificationGroupByArgs<ExtArgs>
            result: $Utils.Optional<NotificationGroupByOutputType>[]
          }
          count: {
            args: Prisma.NotificationCountArgs<ExtArgs>
            result: $Utils.Optional<NotificationCountAggregateOutputType> | number
          }
        }
      }
      EmailLog: {
        payload: Prisma.$EmailLogPayload<ExtArgs>
        fields: Prisma.EmailLogFieldRefs
        operations: {
          findUnique: {
            args: Prisma.EmailLogFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.EmailLogFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload>
          }
          findFirst: {
            args: Prisma.EmailLogFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.EmailLogFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload>
          }
          findMany: {
            args: Prisma.EmailLogFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload>[]
          }
          create: {
            args: Prisma.EmailLogCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload>
          }
          createMany: {
            args: Prisma.EmailLogCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.EmailLogCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload>[]
          }
          delete: {
            args: Prisma.EmailLogDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload>
          }
          update: {
            args: Prisma.EmailLogUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload>
          }
          deleteMany: {
            args: Prisma.EmailLogDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.EmailLogUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.EmailLogUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload>[]
          }
          upsert: {
            args: Prisma.EmailLogUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailLogPayload>
          }
          aggregate: {
            args: Prisma.EmailLogAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateEmailLog>
          }
          groupBy: {
            args: Prisma.EmailLogGroupByArgs<ExtArgs>
            result: $Utils.Optional<EmailLogGroupByOutputType>[]
          }
          count: {
            args: Prisma.EmailLogCountArgs<ExtArgs>
            result: $Utils.Optional<EmailLogCountAggregateOutputType> | number
          }
        }
      }
      AppLog: {
        payload: Prisma.$AppLogPayload<ExtArgs>
        fields: Prisma.AppLogFieldRefs
        operations: {
          findUnique: {
            args: Prisma.AppLogFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.AppLogFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload>
          }
          findFirst: {
            args: Prisma.AppLogFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.AppLogFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload>
          }
          findMany: {
            args: Prisma.AppLogFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload>[]
          }
          create: {
            args: Prisma.AppLogCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload>
          }
          createMany: {
            args: Prisma.AppLogCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.AppLogCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload>[]
          }
          delete: {
            args: Prisma.AppLogDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload>
          }
          update: {
            args: Prisma.AppLogUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload>
          }
          deleteMany: {
            args: Prisma.AppLogDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.AppLogUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.AppLogUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload>[]
          }
          upsert: {
            args: Prisma.AppLogUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AppLogPayload>
          }
          aggregate: {
            args: Prisma.AppLogAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateAppLog>
          }
          groupBy: {
            args: Prisma.AppLogGroupByArgs<ExtArgs>
            result: $Utils.Optional<AppLogGroupByOutputType>[]
          }
          count: {
            args: Prisma.AppLogCountArgs<ExtArgs>
            result: $Utils.Optional<AppLogCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Shorthand for `emit: 'stdout'`
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events only
     * log: [
     *   { emit: 'event', level: 'query' },
     *   { emit: 'event', level: 'info' },
     *   { emit: 'event', level: 'warn' }
     *   { emit: 'event', level: 'error' }
     * ]
     * 
     * / Emit as events and log to stdout
     * og: [
     *  { emit: 'stdout', level: 'query' },
     *  { emit: 'stdout', level: 'info' },
     *  { emit: 'stdout', level: 'warn' }
     *  { emit: 'stdout', level: 'error' }
     * 
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
    /**
     * Global configuration for omitting model fields by default.
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   omit: {
     *     user: {
     *       password: true
     *     }
     *   }
     * })
     * ```
     */
    omit?: Prisma.GlobalOmitConfig
  }
  export type GlobalOmitConfig = {
    user?: UserOmit
    exercisePlan?: ExercisePlanOmit
    exercisePlanItem?: ExercisePlanItemOmit
    exerciseCompletion?: ExerciseCompletionOmit
    exerciseActivity?: ExerciseActivityOmit
    mealEntry?: MealEntryOmit
    userPreference?: UserPreferenceOmit
    progress?: ProgressOmit
    notification?: NotificationOmit
    emailLog?: EmailLogOmit
    appLog?: AppLogOmit
  }

  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;

  export type GetLogType<T> = CheckIsLogLevel<
    T extends LogDefinition ? T['level'] : T
  >;

  export type GetEvents<T extends any[]> = T extends Array<LogLevel | LogDefinition>
    ? GetLogType<T[number]>
    : never;

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'updateManyAndReturn'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type UserCountOutputType
   */

  export type UserCountOutputType = {
    progress: number
    mealEntries: number
    exercisePlans: number
    exerciseCompletions: number
    exerciseActivities: number
    notifications: number
    emailLogs: number
  }

  export type UserCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    progress?: boolean | UserCountOutputTypeCountProgressArgs
    mealEntries?: boolean | UserCountOutputTypeCountMealEntriesArgs
    exercisePlans?: boolean | UserCountOutputTypeCountExercisePlansArgs
    exerciseCompletions?: boolean | UserCountOutputTypeCountExerciseCompletionsArgs
    exerciseActivities?: boolean | UserCountOutputTypeCountExerciseActivitiesArgs
    notifications?: boolean | UserCountOutputTypeCountNotificationsArgs
    emailLogs?: boolean | UserCountOutputTypeCountEmailLogsArgs
  }

  // Custom InputTypes
  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserCountOutputType
     */
    select?: UserCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountProgressArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ProgressWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountMealEntriesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: MealEntryWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountExercisePlansArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExercisePlanWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountExerciseCompletionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExerciseCompletionWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountExerciseActivitiesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExerciseActivityWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountNotificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountEmailLogsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EmailLogWhereInput
  }


  /**
   * Count Type ExercisePlanCountOutputType
   */

  export type ExercisePlanCountOutputType = {
    items: number
  }

  export type ExercisePlanCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    items?: boolean | ExercisePlanCountOutputTypeCountItemsArgs
  }

  // Custom InputTypes
  /**
   * ExercisePlanCountOutputType without action
   */
  export type ExercisePlanCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanCountOutputType
     */
    select?: ExercisePlanCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * ExercisePlanCountOutputType without action
   */
  export type ExercisePlanCountOutputTypeCountItemsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExercisePlanItemWhereInput
  }


  /**
   * Count Type ExercisePlanItemCountOutputType
   */

  export type ExercisePlanItemCountOutputType = {
    completions: number
  }

  export type ExercisePlanItemCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    completions?: boolean | ExercisePlanItemCountOutputTypeCountCompletionsArgs
  }

  // Custom InputTypes
  /**
   * ExercisePlanItemCountOutputType without action
   */
  export type ExercisePlanItemCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItemCountOutputType
     */
    select?: ExercisePlanItemCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * ExercisePlanItemCountOutputType without action
   */
  export type ExercisePlanItemCountOutputTypeCountCompletionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExerciseCompletionWhereInput
  }


  /**
   * Models
   */

  /**
   * Model User
   */

  export type AggregateUser = {
    _count: UserCountAggregateOutputType | null
    _avg: UserAvgAggregateOutputType | null
    _sum: UserSumAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  export type UserAvgAggregateOutputType = {
    age: number | null
    weight: number | null
    height: number | null
    targetCalories: number | null
    targetProtein: number | null
    targetCarbs: number | null
    targetFat: number | null
  }

  export type UserSumAggregateOutputType = {
    age: number | null
    weight: number | null
    height: number | null
    targetCalories: number | null
    targetProtein: number | null
    targetCarbs: number | null
    targetFat: number | null
  }

  export type UserMinAggregateOutputType = {
    id: string | null
    clerkId: string | null
    email: string | null
    name: string | null
    role: string | null
    age: number | null
    weight: number | null
    goals: string | null
    sex: string | null
    createdAt: Date | null
    updatedAt: Date | null
    activityLevel: string | null
    height: number | null
    diet_preference: string | null
    targetCalories: number | null
    targetProtein: number | null
    targetCarbs: number | null
    targetFat: number | null
  }

  export type UserMaxAggregateOutputType = {
    id: string | null
    clerkId: string | null
    email: string | null
    name: string | null
    role: string | null
    age: number | null
    weight: number | null
    goals: string | null
    sex: string | null
    createdAt: Date | null
    updatedAt: Date | null
    activityLevel: string | null
    height: number | null
    diet_preference: string | null
    targetCalories: number | null
    targetProtein: number | null
    targetCarbs: number | null
    targetFat: number | null
  }

  export type UserCountAggregateOutputType = {
    id: number
    clerkId: number
    email: number
    name: number
    role: number
    age: number
    weight: number
    goals: number
    sex: number
    createdAt: number
    updatedAt: number
    activityLevel: number
    height: number
    diet_preference: number
    targetCalories: number
    targetProtein: number
    targetCarbs: number
    targetFat: number
    _all: number
  }


  export type UserAvgAggregateInputType = {
    age?: true
    weight?: true
    height?: true
    targetCalories?: true
    targetProtein?: true
    targetCarbs?: true
    targetFat?: true
  }

  export type UserSumAggregateInputType = {
    age?: true
    weight?: true
    height?: true
    targetCalories?: true
    targetProtein?: true
    targetCarbs?: true
    targetFat?: true
  }

  export type UserMinAggregateInputType = {
    id?: true
    clerkId?: true
    email?: true
    name?: true
    role?: true
    age?: true
    weight?: true
    goals?: true
    sex?: true
    createdAt?: true
    updatedAt?: true
    activityLevel?: true
    height?: true
    diet_preference?: true
    targetCalories?: true
    targetProtein?: true
    targetCarbs?: true
    targetFat?: true
  }

  export type UserMaxAggregateInputType = {
    id?: true
    clerkId?: true
    email?: true
    name?: true
    role?: true
    age?: true
    weight?: true
    goals?: true
    sex?: true
    createdAt?: true
    updatedAt?: true
    activityLevel?: true
    height?: true
    diet_preference?: true
    targetCalories?: true
    targetProtein?: true
    targetCarbs?: true
    targetFat?: true
  }

  export type UserCountAggregateInputType = {
    id?: true
    clerkId?: true
    email?: true
    name?: true
    role?: true
    age?: true
    weight?: true
    goals?: true
    sex?: true
    createdAt?: true
    updatedAt?: true
    activityLevel?: true
    height?: true
    diet_preference?: true
    targetCalories?: true
    targetProtein?: true
    targetCarbs?: true
    targetFat?: true
    _all?: true
  }

  export type UserAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which User to aggregate.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Users
    **/
    _count?: true | UserCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: UserAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: UserSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UserMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UserMaxAggregateInputType
  }

  export type GetUserAggregateType<T extends UserAggregateArgs> = {
        [P in keyof T & keyof AggregateUser]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUser[P]>
      : GetScalarType<T[P], AggregateUser[P]>
  }




  export type UserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserWhereInput
    orderBy?: UserOrderByWithAggregationInput | UserOrderByWithAggregationInput[]
    by: UserScalarFieldEnum[] | UserScalarFieldEnum
    having?: UserScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UserCountAggregateInputType | true
    _avg?: UserAvgAggregateInputType
    _sum?: UserSumAggregateInputType
    _min?: UserMinAggregateInputType
    _max?: UserMaxAggregateInputType
  }

  export type UserGroupByOutputType = {
    id: string
    clerkId: string
    email: string
    name: string | null
    role: string
    age: number | null
    weight: number | null
    goals: string | null
    sex: string | null
    createdAt: Date
    updatedAt: Date
    activityLevel: string | null
    height: number | null
    diet_preference: string | null
    targetCalories: number | null
    targetProtein: number | null
    targetCarbs: number | null
    targetFat: number | null
    _count: UserCountAggregateOutputType | null
    _avg: UserAvgAggregateOutputType | null
    _sum: UserSumAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  type GetUserGroupByPayload<T extends UserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UserGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UserGroupByOutputType[P]>
            : GetScalarType<T[P], UserGroupByOutputType[P]>
        }
      >
    >


  export type UserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clerkId?: boolean
    email?: boolean
    name?: boolean
    role?: boolean
    age?: boolean
    weight?: boolean
    goals?: boolean
    sex?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    activityLevel?: boolean
    height?: boolean
    diet_preference?: boolean
    targetCalories?: boolean
    targetProtein?: boolean
    targetCarbs?: boolean
    targetFat?: boolean
    progress?: boolean | User$progressArgs<ExtArgs>
    mealEntries?: boolean | User$mealEntriesArgs<ExtArgs>
    exercisePlans?: boolean | User$exercisePlansArgs<ExtArgs>
    exerciseCompletions?: boolean | User$exerciseCompletionsArgs<ExtArgs>
    exerciseActivities?: boolean | User$exerciseActivitiesArgs<ExtArgs>
    notifications?: boolean | User$notificationsArgs<ExtArgs>
    emailLogs?: boolean | User$emailLogsArgs<ExtArgs>
    preferences?: boolean | User$preferencesArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clerkId?: boolean
    email?: boolean
    name?: boolean
    role?: boolean
    age?: boolean
    weight?: boolean
    goals?: boolean
    sex?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    activityLevel?: boolean
    height?: boolean
    diet_preference?: boolean
    targetCalories?: boolean
    targetProtein?: boolean
    targetCarbs?: boolean
    targetFat?: boolean
  }, ExtArgs["result"]["user"]>

  export type UserSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    clerkId?: boolean
    email?: boolean
    name?: boolean
    role?: boolean
    age?: boolean
    weight?: boolean
    goals?: boolean
    sex?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    activityLevel?: boolean
    height?: boolean
    diet_preference?: boolean
    targetCalories?: boolean
    targetProtein?: boolean
    targetCarbs?: boolean
    targetFat?: boolean
  }, ExtArgs["result"]["user"]>

  export type UserSelectScalar = {
    id?: boolean
    clerkId?: boolean
    email?: boolean
    name?: boolean
    role?: boolean
    age?: boolean
    weight?: boolean
    goals?: boolean
    sex?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    activityLevel?: boolean
    height?: boolean
    diet_preference?: boolean
    targetCalories?: boolean
    targetProtein?: boolean
    targetCarbs?: boolean
    targetFat?: boolean
  }

  export type UserOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "clerkId" | "email" | "name" | "role" | "age" | "weight" | "goals" | "sex" | "createdAt" | "updatedAt" | "activityLevel" | "height" | "diet_preference" | "targetCalories" | "targetProtein" | "targetCarbs" | "targetFat", ExtArgs["result"]["user"]>
  export type UserInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    progress?: boolean | User$progressArgs<ExtArgs>
    mealEntries?: boolean | User$mealEntriesArgs<ExtArgs>
    exercisePlans?: boolean | User$exercisePlansArgs<ExtArgs>
    exerciseCompletions?: boolean | User$exerciseCompletionsArgs<ExtArgs>
    exerciseActivities?: boolean | User$exerciseActivitiesArgs<ExtArgs>
    notifications?: boolean | User$notificationsArgs<ExtArgs>
    emailLogs?: boolean | User$emailLogsArgs<ExtArgs>
    preferences?: boolean | User$preferencesArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type UserIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type UserIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $UserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "User"
    objects: {
      progress: Prisma.$ProgressPayload<ExtArgs>[]
      mealEntries: Prisma.$MealEntryPayload<ExtArgs>[]
      exercisePlans: Prisma.$ExercisePlanPayload<ExtArgs>[]
      exerciseCompletions: Prisma.$ExerciseCompletionPayload<ExtArgs>[]
      exerciseActivities: Prisma.$ExerciseActivityPayload<ExtArgs>[]
      notifications: Prisma.$NotificationPayload<ExtArgs>[]
      emailLogs: Prisma.$EmailLogPayload<ExtArgs>[]
      preferences: Prisma.$UserPreferencePayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      clerkId: string
      email: string
      name: string | null
      role: string
      age: number | null
      weight: number | null
      goals: string | null
      sex: string | null
      createdAt: Date
      updatedAt: Date
      activityLevel: string | null
      height: number | null
      diet_preference: string | null
      targetCalories: number | null
      targetProtein: number | null
      targetCarbs: number | null
      targetFat: number | null
    }, ExtArgs["result"]["user"]>
    composites: {}
  }

  type UserGetPayload<S extends boolean | null | undefined | UserDefaultArgs> = $Result.GetResult<Prisma.$UserPayload, S>

  type UserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<UserFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: UserCountAggregateInputType | true
    }

  export interface UserDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['User'], meta: { name: 'User' } }
    /**
     * Find zero or one User that matches the filter.
     * @param {UserFindUniqueArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserFindUniqueArgs>(args: SelectSubset<T, UserFindUniqueArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one User that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UserFindUniqueOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserFindUniqueOrThrowArgs>(args: SelectSubset<T, UserFindUniqueOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserFindFirstArgs>(args?: SelectSubset<T, UserFindFirstArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserFindFirstOrThrowArgs>(args?: SelectSubset<T, UserFindFirstOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Users that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Users
     * const users = await prisma.user.findMany()
     * 
     * // Get first 10 Users
     * const users = await prisma.user.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const userWithIdOnly = await prisma.user.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends UserFindManyArgs>(args?: SelectSubset<T, UserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a User.
     * @param {UserCreateArgs} args - Arguments to create a User.
     * @example
     * // Create one User
     * const User = await prisma.user.create({
     *   data: {
     *     // ... data to create a User
     *   }
     * })
     * 
     */
    create<T extends UserCreateArgs>(args: SelectSubset<T, UserCreateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Users.
     * @param {UserCreateManyArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends UserCreateManyArgs>(args?: SelectSubset<T, UserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Users and returns the data saved in the database.
     * @param {UserCreateManyAndReturnArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Users and only return the `id`
     * const userWithIdOnly = await prisma.user.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends UserCreateManyAndReturnArgs>(args?: SelectSubset<T, UserCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a User.
     * @param {UserDeleteArgs} args - Arguments to delete one User.
     * @example
     * // Delete one User
     * const User = await prisma.user.delete({
     *   where: {
     *     // ... filter to delete one User
     *   }
     * })
     * 
     */
    delete<T extends UserDeleteArgs>(args: SelectSubset<T, UserDeleteArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one User.
     * @param {UserUpdateArgs} args - Arguments to update one User.
     * @example
     * // Update one User
     * const user = await prisma.user.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends UserUpdateArgs>(args: SelectSubset<T, UserUpdateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Users.
     * @param {UserDeleteManyArgs} args - Arguments to filter Users to delete.
     * @example
     * // Delete a few Users
     * const { count } = await prisma.user.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends UserDeleteManyArgs>(args?: SelectSubset<T, UserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends UserUpdateManyArgs>(args: SelectSubset<T, UserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users and returns the data updated in the database.
     * @param {UserUpdateManyAndReturnArgs} args - Arguments to update many Users.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Users and only return the `id`
     * const userWithIdOnly = await prisma.user.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends UserUpdateManyAndReturnArgs>(args: SelectSubset<T, UserUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one User.
     * @param {UserUpsertArgs} args - Arguments to update or create a User.
     * @example
     * // Update or create a User
     * const user = await prisma.user.upsert({
     *   create: {
     *     // ... data to create a User
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the User we want to update
     *   }
     * })
     */
    upsert<T extends UserUpsertArgs>(args: SelectSubset<T, UserUpsertArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserCountArgs} args - Arguments to filter Users to count.
     * @example
     * // Count the number of Users
     * const count = await prisma.user.count({
     *   where: {
     *     // ... the filter for the Users we want to count
     *   }
     * })
    **/
    count<T extends UserCountArgs>(
      args?: Subset<T, UserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UserCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends UserAggregateArgs>(args: Subset<T, UserAggregateArgs>): Prisma.PrismaPromise<GetUserAggregateType<T>>

    /**
     * Group by User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends UserGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: UserGroupByArgs['orderBy'] }
        : { orderBy?: UserGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, UserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the User model
   */
  readonly fields: UserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for User.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    progress<T extends User$progressArgs<ExtArgs> = {}>(args?: Subset<T, User$progressArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    mealEntries<T extends User$mealEntriesArgs<ExtArgs> = {}>(args?: Subset<T, User$mealEntriesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    exercisePlans<T extends User$exercisePlansArgs<ExtArgs> = {}>(args?: Subset<T, User$exercisePlansArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    exerciseCompletions<T extends User$exerciseCompletionsArgs<ExtArgs> = {}>(args?: Subset<T, User$exerciseCompletionsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    exerciseActivities<T extends User$exerciseActivitiesArgs<ExtArgs> = {}>(args?: Subset<T, User$exerciseActivitiesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    notifications<T extends User$notificationsArgs<ExtArgs> = {}>(args?: Subset<T, User$notificationsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    emailLogs<T extends User$emailLogsArgs<ExtArgs> = {}>(args?: Subset<T, User$emailLogsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    preferences<T extends User$preferencesArgs<ExtArgs> = {}>(args?: Subset<T, User$preferencesArgs<ExtArgs>>): Prisma__UserPreferenceClient<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the User model
   */
  interface UserFieldRefs {
    readonly id: FieldRef<"User", 'String'>
    readonly clerkId: FieldRef<"User", 'String'>
    readonly email: FieldRef<"User", 'String'>
    readonly name: FieldRef<"User", 'String'>
    readonly role: FieldRef<"User", 'String'>
    readonly age: FieldRef<"User", 'Int'>
    readonly weight: FieldRef<"User", 'Float'>
    readonly goals: FieldRef<"User", 'String'>
    readonly sex: FieldRef<"User", 'String'>
    readonly createdAt: FieldRef<"User", 'DateTime'>
    readonly updatedAt: FieldRef<"User", 'DateTime'>
    readonly activityLevel: FieldRef<"User", 'String'>
    readonly height: FieldRef<"User", 'Float'>
    readonly diet_preference: FieldRef<"User", 'String'>
    readonly targetCalories: FieldRef<"User", 'Int'>
    readonly targetProtein: FieldRef<"User", 'Int'>
    readonly targetCarbs: FieldRef<"User", 'Int'>
    readonly targetFat: FieldRef<"User", 'Int'>
  }
    

  // Custom InputTypes
  /**
   * User findUnique
   */
  export type UserFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findUniqueOrThrow
   */
  export type UserFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findFirst
   */
  export type UserFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findFirstOrThrow
   */
  export type UserFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findMany
   */
  export type UserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which Users to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User create
   */
  export type UserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to create a User.
     */
    data: XOR<UserCreateInput, UserUncheckedCreateInput>
  }

  /**
   * User createMany
   */
  export type UserCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * User createManyAndReturn
   */
  export type UserCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * User update
   */
  export type UserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to update a User.
     */
    data: XOR<UserUpdateInput, UserUncheckedUpdateInput>
    /**
     * Choose, which User to update.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User updateMany
   */
  export type UserUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to update.
     */
    limit?: number
  }

  /**
   * User updateManyAndReturn
   */
  export type UserUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to update.
     */
    limit?: number
  }

  /**
   * User upsert
   */
  export type UserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The filter to search for the User to update in case it exists.
     */
    where: UserWhereUniqueInput
    /**
     * In case the User found by the `where` argument doesn't exist, create a new User with this data.
     */
    create: XOR<UserCreateInput, UserUncheckedCreateInput>
    /**
     * In case the User was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserUpdateInput, UserUncheckedUpdateInput>
  }

  /**
   * User delete
   */
  export type UserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter which User to delete.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User deleteMany
   */
  export type UserDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Users to delete
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to delete.
     */
    limit?: number
  }

  /**
   * User.progress
   */
  export type User$progressArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    where?: ProgressWhereInput
    orderBy?: ProgressOrderByWithRelationInput | ProgressOrderByWithRelationInput[]
    cursor?: ProgressWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ProgressScalarFieldEnum | ProgressScalarFieldEnum[]
  }

  /**
   * User.mealEntries
   */
  export type User$mealEntriesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    where?: MealEntryWhereInput
    orderBy?: MealEntryOrderByWithRelationInput | MealEntryOrderByWithRelationInput[]
    cursor?: MealEntryWhereUniqueInput
    take?: number
    skip?: number
    distinct?: MealEntryScalarFieldEnum | MealEntryScalarFieldEnum[]
  }

  /**
   * User.exercisePlans
   */
  export type User$exercisePlansArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    where?: ExercisePlanWhereInput
    orderBy?: ExercisePlanOrderByWithRelationInput | ExercisePlanOrderByWithRelationInput[]
    cursor?: ExercisePlanWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ExercisePlanScalarFieldEnum | ExercisePlanScalarFieldEnum[]
  }

  /**
   * User.exerciseCompletions
   */
  export type User$exerciseCompletionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    where?: ExerciseCompletionWhereInput
    orderBy?: ExerciseCompletionOrderByWithRelationInput | ExerciseCompletionOrderByWithRelationInput[]
    cursor?: ExerciseCompletionWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ExerciseCompletionScalarFieldEnum | ExerciseCompletionScalarFieldEnum[]
  }

  /**
   * User.exerciseActivities
   */
  export type User$exerciseActivitiesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    where?: ExerciseActivityWhereInput
    orderBy?: ExerciseActivityOrderByWithRelationInput | ExerciseActivityOrderByWithRelationInput[]
    cursor?: ExerciseActivityWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ExerciseActivityScalarFieldEnum | ExerciseActivityScalarFieldEnum[]
  }

  /**
   * User.notifications
   */
  export type User$notificationsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    cursor?: NotificationWhereUniqueInput
    take?: number
    skip?: number
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * User.emailLogs
   */
  export type User$emailLogsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    where?: EmailLogWhereInput
    orderBy?: EmailLogOrderByWithRelationInput | EmailLogOrderByWithRelationInput[]
    cursor?: EmailLogWhereUniqueInput
    take?: number
    skip?: number
    distinct?: EmailLogScalarFieldEnum | EmailLogScalarFieldEnum[]
  }

  /**
   * User.preferences
   */
  export type User$preferencesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    where?: UserPreferenceWhereInput
  }

  /**
   * User without action
   */
  export type UserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
  }


  /**
   * Model ExercisePlan
   */

  export type AggregateExercisePlan = {
    _count: ExercisePlanCountAggregateOutputType | null
    _avg: ExercisePlanAvgAggregateOutputType | null
    _sum: ExercisePlanSumAggregateOutputType | null
    _min: ExercisePlanMinAggregateOutputType | null
    _max: ExercisePlanMaxAggregateOutputType | null
  }

  export type ExercisePlanAvgAggregateOutputType = {
    durationMinutes: number | null
    frequencyPerWeek: number | null
  }

  export type ExercisePlanSumAggregateOutputType = {
    durationMinutes: number | null
    frequencyPerWeek: number | null
  }

  export type ExercisePlanMinAggregateOutputType = {
    id: string | null
    userId: string | null
    name: string | null
    focus: string | null
    difficulty: string | null
    durationMinutes: number | null
    frequencyPerWeek: number | null
    description: string | null
    isActive: boolean | null
    completed: boolean | null
    completedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ExercisePlanMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    name: string | null
    focus: string | null
    difficulty: string | null
    durationMinutes: number | null
    frequencyPerWeek: number | null
    description: string | null
    isActive: boolean | null
    completed: boolean | null
    completedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ExercisePlanCountAggregateOutputType = {
    id: number
    userId: number
    name: number
    focus: number
    difficulty: number
    durationMinutes: number
    frequencyPerWeek: number
    description: number
    isActive: number
    completed: number
    completedAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ExercisePlanAvgAggregateInputType = {
    durationMinutes?: true
    frequencyPerWeek?: true
  }

  export type ExercisePlanSumAggregateInputType = {
    durationMinutes?: true
    frequencyPerWeek?: true
  }

  export type ExercisePlanMinAggregateInputType = {
    id?: true
    userId?: true
    name?: true
    focus?: true
    difficulty?: true
    durationMinutes?: true
    frequencyPerWeek?: true
    description?: true
    isActive?: true
    completed?: true
    completedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ExercisePlanMaxAggregateInputType = {
    id?: true
    userId?: true
    name?: true
    focus?: true
    difficulty?: true
    durationMinutes?: true
    frequencyPerWeek?: true
    description?: true
    isActive?: true
    completed?: true
    completedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ExercisePlanCountAggregateInputType = {
    id?: true
    userId?: true
    name?: true
    focus?: true
    difficulty?: true
    durationMinutes?: true
    frequencyPerWeek?: true
    description?: true
    isActive?: true
    completed?: true
    completedAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ExercisePlanAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ExercisePlan to aggregate.
     */
    where?: ExercisePlanWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExercisePlans to fetch.
     */
    orderBy?: ExercisePlanOrderByWithRelationInput | ExercisePlanOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ExercisePlanWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExercisePlans from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExercisePlans.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ExercisePlans
    **/
    _count?: true | ExercisePlanCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ExercisePlanAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ExercisePlanSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ExercisePlanMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ExercisePlanMaxAggregateInputType
  }

  export type GetExercisePlanAggregateType<T extends ExercisePlanAggregateArgs> = {
        [P in keyof T & keyof AggregateExercisePlan]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateExercisePlan[P]>
      : GetScalarType<T[P], AggregateExercisePlan[P]>
  }




  export type ExercisePlanGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExercisePlanWhereInput
    orderBy?: ExercisePlanOrderByWithAggregationInput | ExercisePlanOrderByWithAggregationInput[]
    by: ExercisePlanScalarFieldEnum[] | ExercisePlanScalarFieldEnum
    having?: ExercisePlanScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ExercisePlanCountAggregateInputType | true
    _avg?: ExercisePlanAvgAggregateInputType
    _sum?: ExercisePlanSumAggregateInputType
    _min?: ExercisePlanMinAggregateInputType
    _max?: ExercisePlanMaxAggregateInputType
  }

  export type ExercisePlanGroupByOutputType = {
    id: string
    userId: string
    name: string
    focus: string
    difficulty: string
    durationMinutes: number
    frequencyPerWeek: number
    description: string | null
    isActive: boolean
    completed: boolean
    completedAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: ExercisePlanCountAggregateOutputType | null
    _avg: ExercisePlanAvgAggregateOutputType | null
    _sum: ExercisePlanSumAggregateOutputType | null
    _min: ExercisePlanMinAggregateOutputType | null
    _max: ExercisePlanMaxAggregateOutputType | null
  }

  type GetExercisePlanGroupByPayload<T extends ExercisePlanGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ExercisePlanGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ExercisePlanGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ExercisePlanGroupByOutputType[P]>
            : GetScalarType<T[P], ExercisePlanGroupByOutputType[P]>
        }
      >
    >


  export type ExercisePlanSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    name?: boolean
    focus?: boolean
    difficulty?: boolean
    durationMinutes?: boolean
    frequencyPerWeek?: boolean
    description?: boolean
    isActive?: boolean
    completed?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    items?: boolean | ExercisePlan$itemsArgs<ExtArgs>
    _count?: boolean | ExercisePlanCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exercisePlan"]>

  export type ExercisePlanSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    name?: boolean
    focus?: boolean
    difficulty?: boolean
    durationMinutes?: boolean
    frequencyPerWeek?: boolean
    description?: boolean
    isActive?: boolean
    completed?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exercisePlan"]>

  export type ExercisePlanSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    name?: boolean
    focus?: boolean
    difficulty?: boolean
    durationMinutes?: boolean
    frequencyPerWeek?: boolean
    description?: boolean
    isActive?: boolean
    completed?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exercisePlan"]>

  export type ExercisePlanSelectScalar = {
    id?: boolean
    userId?: boolean
    name?: boolean
    focus?: boolean
    difficulty?: boolean
    durationMinutes?: boolean
    frequencyPerWeek?: boolean
    description?: boolean
    isActive?: boolean
    completed?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ExercisePlanOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "name" | "focus" | "difficulty" | "durationMinutes" | "frequencyPerWeek" | "description" | "isActive" | "completed" | "completedAt" | "createdAt" | "updatedAt", ExtArgs["result"]["exercisePlan"]>
  export type ExercisePlanInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    items?: boolean | ExercisePlan$itemsArgs<ExtArgs>
    _count?: boolean | ExercisePlanCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type ExercisePlanIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type ExercisePlanIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $ExercisePlanPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ExercisePlan"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
      items: Prisma.$ExercisePlanItemPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      name: string
      focus: string
      difficulty: string
      durationMinutes: number
      frequencyPerWeek: number
      description: string | null
      isActive: boolean
      completed: boolean
      completedAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["exercisePlan"]>
    composites: {}
  }

  type ExercisePlanGetPayload<S extends boolean | null | undefined | ExercisePlanDefaultArgs> = $Result.GetResult<Prisma.$ExercisePlanPayload, S>

  type ExercisePlanCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ExercisePlanFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ExercisePlanCountAggregateInputType | true
    }

  export interface ExercisePlanDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ExercisePlan'], meta: { name: 'ExercisePlan' } }
    /**
     * Find zero or one ExercisePlan that matches the filter.
     * @param {ExercisePlanFindUniqueArgs} args - Arguments to find a ExercisePlan
     * @example
     * // Get one ExercisePlan
     * const exercisePlan = await prisma.exercisePlan.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ExercisePlanFindUniqueArgs>(args: SelectSubset<T, ExercisePlanFindUniqueArgs<ExtArgs>>): Prisma__ExercisePlanClient<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ExercisePlan that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ExercisePlanFindUniqueOrThrowArgs} args - Arguments to find a ExercisePlan
     * @example
     * // Get one ExercisePlan
     * const exercisePlan = await prisma.exercisePlan.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ExercisePlanFindUniqueOrThrowArgs>(args: SelectSubset<T, ExercisePlanFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ExercisePlanClient<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ExercisePlan that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanFindFirstArgs} args - Arguments to find a ExercisePlan
     * @example
     * // Get one ExercisePlan
     * const exercisePlan = await prisma.exercisePlan.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ExercisePlanFindFirstArgs>(args?: SelectSubset<T, ExercisePlanFindFirstArgs<ExtArgs>>): Prisma__ExercisePlanClient<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ExercisePlan that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanFindFirstOrThrowArgs} args - Arguments to find a ExercisePlan
     * @example
     * // Get one ExercisePlan
     * const exercisePlan = await prisma.exercisePlan.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ExercisePlanFindFirstOrThrowArgs>(args?: SelectSubset<T, ExercisePlanFindFirstOrThrowArgs<ExtArgs>>): Prisma__ExercisePlanClient<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ExercisePlans that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ExercisePlans
     * const exercisePlans = await prisma.exercisePlan.findMany()
     * 
     * // Get first 10 ExercisePlans
     * const exercisePlans = await prisma.exercisePlan.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const exercisePlanWithIdOnly = await prisma.exercisePlan.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ExercisePlanFindManyArgs>(args?: SelectSubset<T, ExercisePlanFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ExercisePlan.
     * @param {ExercisePlanCreateArgs} args - Arguments to create a ExercisePlan.
     * @example
     * // Create one ExercisePlan
     * const ExercisePlan = await prisma.exercisePlan.create({
     *   data: {
     *     // ... data to create a ExercisePlan
     *   }
     * })
     * 
     */
    create<T extends ExercisePlanCreateArgs>(args: SelectSubset<T, ExercisePlanCreateArgs<ExtArgs>>): Prisma__ExercisePlanClient<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ExercisePlans.
     * @param {ExercisePlanCreateManyArgs} args - Arguments to create many ExercisePlans.
     * @example
     * // Create many ExercisePlans
     * const exercisePlan = await prisma.exercisePlan.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ExercisePlanCreateManyArgs>(args?: SelectSubset<T, ExercisePlanCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ExercisePlans and returns the data saved in the database.
     * @param {ExercisePlanCreateManyAndReturnArgs} args - Arguments to create many ExercisePlans.
     * @example
     * // Create many ExercisePlans
     * const exercisePlan = await prisma.exercisePlan.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ExercisePlans and only return the `id`
     * const exercisePlanWithIdOnly = await prisma.exercisePlan.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ExercisePlanCreateManyAndReturnArgs>(args?: SelectSubset<T, ExercisePlanCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ExercisePlan.
     * @param {ExercisePlanDeleteArgs} args - Arguments to delete one ExercisePlan.
     * @example
     * // Delete one ExercisePlan
     * const ExercisePlan = await prisma.exercisePlan.delete({
     *   where: {
     *     // ... filter to delete one ExercisePlan
     *   }
     * })
     * 
     */
    delete<T extends ExercisePlanDeleteArgs>(args: SelectSubset<T, ExercisePlanDeleteArgs<ExtArgs>>): Prisma__ExercisePlanClient<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ExercisePlan.
     * @param {ExercisePlanUpdateArgs} args - Arguments to update one ExercisePlan.
     * @example
     * // Update one ExercisePlan
     * const exercisePlan = await prisma.exercisePlan.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ExercisePlanUpdateArgs>(args: SelectSubset<T, ExercisePlanUpdateArgs<ExtArgs>>): Prisma__ExercisePlanClient<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ExercisePlans.
     * @param {ExercisePlanDeleteManyArgs} args - Arguments to filter ExercisePlans to delete.
     * @example
     * // Delete a few ExercisePlans
     * const { count } = await prisma.exercisePlan.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ExercisePlanDeleteManyArgs>(args?: SelectSubset<T, ExercisePlanDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ExercisePlans.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ExercisePlans
     * const exercisePlan = await prisma.exercisePlan.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ExercisePlanUpdateManyArgs>(args: SelectSubset<T, ExercisePlanUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ExercisePlans and returns the data updated in the database.
     * @param {ExercisePlanUpdateManyAndReturnArgs} args - Arguments to update many ExercisePlans.
     * @example
     * // Update many ExercisePlans
     * const exercisePlan = await prisma.exercisePlan.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ExercisePlans and only return the `id`
     * const exercisePlanWithIdOnly = await prisma.exercisePlan.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ExercisePlanUpdateManyAndReturnArgs>(args: SelectSubset<T, ExercisePlanUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ExercisePlan.
     * @param {ExercisePlanUpsertArgs} args - Arguments to update or create a ExercisePlan.
     * @example
     * // Update or create a ExercisePlan
     * const exercisePlan = await prisma.exercisePlan.upsert({
     *   create: {
     *     // ... data to create a ExercisePlan
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ExercisePlan we want to update
     *   }
     * })
     */
    upsert<T extends ExercisePlanUpsertArgs>(args: SelectSubset<T, ExercisePlanUpsertArgs<ExtArgs>>): Prisma__ExercisePlanClient<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ExercisePlans.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanCountArgs} args - Arguments to filter ExercisePlans to count.
     * @example
     * // Count the number of ExercisePlans
     * const count = await prisma.exercisePlan.count({
     *   where: {
     *     // ... the filter for the ExercisePlans we want to count
     *   }
     * })
    **/
    count<T extends ExercisePlanCountArgs>(
      args?: Subset<T, ExercisePlanCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ExercisePlanCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ExercisePlan.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ExercisePlanAggregateArgs>(args: Subset<T, ExercisePlanAggregateArgs>): Prisma.PrismaPromise<GetExercisePlanAggregateType<T>>

    /**
     * Group by ExercisePlan.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ExercisePlanGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ExercisePlanGroupByArgs['orderBy'] }
        : { orderBy?: ExercisePlanGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ExercisePlanGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetExercisePlanGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ExercisePlan model
   */
  readonly fields: ExercisePlanFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ExercisePlan.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ExercisePlanClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    items<T extends ExercisePlan$itemsArgs<ExtArgs> = {}>(args?: Subset<T, ExercisePlan$itemsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ExercisePlan model
   */
  interface ExercisePlanFieldRefs {
    readonly id: FieldRef<"ExercisePlan", 'String'>
    readonly userId: FieldRef<"ExercisePlan", 'String'>
    readonly name: FieldRef<"ExercisePlan", 'String'>
    readonly focus: FieldRef<"ExercisePlan", 'String'>
    readonly difficulty: FieldRef<"ExercisePlan", 'String'>
    readonly durationMinutes: FieldRef<"ExercisePlan", 'Int'>
    readonly frequencyPerWeek: FieldRef<"ExercisePlan", 'Int'>
    readonly description: FieldRef<"ExercisePlan", 'String'>
    readonly isActive: FieldRef<"ExercisePlan", 'Boolean'>
    readonly completed: FieldRef<"ExercisePlan", 'Boolean'>
    readonly completedAt: FieldRef<"ExercisePlan", 'DateTime'>
    readonly createdAt: FieldRef<"ExercisePlan", 'DateTime'>
    readonly updatedAt: FieldRef<"ExercisePlan", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ExercisePlan findUnique
   */
  export type ExercisePlanFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlan to fetch.
     */
    where: ExercisePlanWhereUniqueInput
  }

  /**
   * ExercisePlan findUniqueOrThrow
   */
  export type ExercisePlanFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlan to fetch.
     */
    where: ExercisePlanWhereUniqueInput
  }

  /**
   * ExercisePlan findFirst
   */
  export type ExercisePlanFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlan to fetch.
     */
    where?: ExercisePlanWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExercisePlans to fetch.
     */
    orderBy?: ExercisePlanOrderByWithRelationInput | ExercisePlanOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ExercisePlans.
     */
    cursor?: ExercisePlanWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExercisePlans from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExercisePlans.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ExercisePlans.
     */
    distinct?: ExercisePlanScalarFieldEnum | ExercisePlanScalarFieldEnum[]
  }

  /**
   * ExercisePlan findFirstOrThrow
   */
  export type ExercisePlanFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlan to fetch.
     */
    where?: ExercisePlanWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExercisePlans to fetch.
     */
    orderBy?: ExercisePlanOrderByWithRelationInput | ExercisePlanOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ExercisePlans.
     */
    cursor?: ExercisePlanWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExercisePlans from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExercisePlans.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ExercisePlans.
     */
    distinct?: ExercisePlanScalarFieldEnum | ExercisePlanScalarFieldEnum[]
  }

  /**
   * ExercisePlan findMany
   */
  export type ExercisePlanFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlans to fetch.
     */
    where?: ExercisePlanWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExercisePlans to fetch.
     */
    orderBy?: ExercisePlanOrderByWithRelationInput | ExercisePlanOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ExercisePlans.
     */
    cursor?: ExercisePlanWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExercisePlans from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExercisePlans.
     */
    skip?: number
    distinct?: ExercisePlanScalarFieldEnum | ExercisePlanScalarFieldEnum[]
  }

  /**
   * ExercisePlan create
   */
  export type ExercisePlanCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    /**
     * The data needed to create a ExercisePlan.
     */
    data: XOR<ExercisePlanCreateInput, ExercisePlanUncheckedCreateInput>
  }

  /**
   * ExercisePlan createMany
   */
  export type ExercisePlanCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ExercisePlans.
     */
    data: ExercisePlanCreateManyInput | ExercisePlanCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ExercisePlan createManyAndReturn
   */
  export type ExercisePlanCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * The data used to create many ExercisePlans.
     */
    data: ExercisePlanCreateManyInput | ExercisePlanCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ExercisePlan update
   */
  export type ExercisePlanUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    /**
     * The data needed to update a ExercisePlan.
     */
    data: XOR<ExercisePlanUpdateInput, ExercisePlanUncheckedUpdateInput>
    /**
     * Choose, which ExercisePlan to update.
     */
    where: ExercisePlanWhereUniqueInput
  }

  /**
   * ExercisePlan updateMany
   */
  export type ExercisePlanUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ExercisePlans.
     */
    data: XOR<ExercisePlanUpdateManyMutationInput, ExercisePlanUncheckedUpdateManyInput>
    /**
     * Filter which ExercisePlans to update
     */
    where?: ExercisePlanWhereInput
    /**
     * Limit how many ExercisePlans to update.
     */
    limit?: number
  }

  /**
   * ExercisePlan updateManyAndReturn
   */
  export type ExercisePlanUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * The data used to update ExercisePlans.
     */
    data: XOR<ExercisePlanUpdateManyMutationInput, ExercisePlanUncheckedUpdateManyInput>
    /**
     * Filter which ExercisePlans to update
     */
    where?: ExercisePlanWhereInput
    /**
     * Limit how many ExercisePlans to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * ExercisePlan upsert
   */
  export type ExercisePlanUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    /**
     * The filter to search for the ExercisePlan to update in case it exists.
     */
    where: ExercisePlanWhereUniqueInput
    /**
     * In case the ExercisePlan found by the `where` argument doesn't exist, create a new ExercisePlan with this data.
     */
    create: XOR<ExercisePlanCreateInput, ExercisePlanUncheckedCreateInput>
    /**
     * In case the ExercisePlan was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ExercisePlanUpdateInput, ExercisePlanUncheckedUpdateInput>
  }

  /**
   * ExercisePlan delete
   */
  export type ExercisePlanDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
    /**
     * Filter which ExercisePlan to delete.
     */
    where: ExercisePlanWhereUniqueInput
  }

  /**
   * ExercisePlan deleteMany
   */
  export type ExercisePlanDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ExercisePlans to delete
     */
    where?: ExercisePlanWhereInput
    /**
     * Limit how many ExercisePlans to delete.
     */
    limit?: number
  }

  /**
   * ExercisePlan.items
   */
  export type ExercisePlan$itemsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    where?: ExercisePlanItemWhereInput
    orderBy?: ExercisePlanItemOrderByWithRelationInput | ExercisePlanItemOrderByWithRelationInput[]
    cursor?: ExercisePlanItemWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ExercisePlanItemScalarFieldEnum | ExercisePlanItemScalarFieldEnum[]
  }

  /**
   * ExercisePlan without action
   */
  export type ExercisePlanDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlan
     */
    select?: ExercisePlanSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlan
     */
    omit?: ExercisePlanOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanInclude<ExtArgs> | null
  }


  /**
   * Model ExercisePlanItem
   */

  export type AggregateExercisePlanItem = {
    _count: ExercisePlanItemCountAggregateOutputType | null
    _avg: ExercisePlanItemAvgAggregateOutputType | null
    _sum: ExercisePlanItemSumAggregateOutputType | null
    _min: ExercisePlanItemMinAggregateOutputType | null
    _max: ExercisePlanItemMaxAggregateOutputType | null
  }

  export type ExercisePlanItemAvgAggregateOutputType = {
    dayOfWeek: number | null
    order: number | null
    sets: number | null
    reps: number | null
    durationMinutes: number | null
    calories: number | null
  }

  export type ExercisePlanItemSumAggregateOutputType = {
    dayOfWeek: number | null
    order: number | null
    sets: number | null
    reps: number | null
    durationMinutes: number | null
    calories: number | null
  }

  export type ExercisePlanItemMinAggregateOutputType = {
    id: string | null
    planId: string | null
    dayOfWeek: number | null
    order: number | null
    name: string | null
    exerciseId: string | null
    category: string | null
    muscleGroup: string | null
    sets: number | null
    reps: number | null
    durationMinutes: number | null
    calories: number | null
    notes: string | null
    completed: boolean | null
    completedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ExercisePlanItemMaxAggregateOutputType = {
    id: string | null
    planId: string | null
    dayOfWeek: number | null
    order: number | null
    name: string | null
    exerciseId: string | null
    category: string | null
    muscleGroup: string | null
    sets: number | null
    reps: number | null
    durationMinutes: number | null
    calories: number | null
    notes: string | null
    completed: boolean | null
    completedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ExercisePlanItemCountAggregateOutputType = {
    id: number
    planId: number
    dayOfWeek: number
    order: number
    name: number
    exerciseId: number
    category: number
    muscleGroup: number
    sets: number
    reps: number
    durationMinutes: number
    calories: number
    notes: number
    completed: number
    completedAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ExercisePlanItemAvgAggregateInputType = {
    dayOfWeek?: true
    order?: true
    sets?: true
    reps?: true
    durationMinutes?: true
    calories?: true
  }

  export type ExercisePlanItemSumAggregateInputType = {
    dayOfWeek?: true
    order?: true
    sets?: true
    reps?: true
    durationMinutes?: true
    calories?: true
  }

  export type ExercisePlanItemMinAggregateInputType = {
    id?: true
    planId?: true
    dayOfWeek?: true
    order?: true
    name?: true
    exerciseId?: true
    category?: true
    muscleGroup?: true
    sets?: true
    reps?: true
    durationMinutes?: true
    calories?: true
    notes?: true
    completed?: true
    completedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ExercisePlanItemMaxAggregateInputType = {
    id?: true
    planId?: true
    dayOfWeek?: true
    order?: true
    name?: true
    exerciseId?: true
    category?: true
    muscleGroup?: true
    sets?: true
    reps?: true
    durationMinutes?: true
    calories?: true
    notes?: true
    completed?: true
    completedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ExercisePlanItemCountAggregateInputType = {
    id?: true
    planId?: true
    dayOfWeek?: true
    order?: true
    name?: true
    exerciseId?: true
    category?: true
    muscleGroup?: true
    sets?: true
    reps?: true
    durationMinutes?: true
    calories?: true
    notes?: true
    completed?: true
    completedAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ExercisePlanItemAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ExercisePlanItem to aggregate.
     */
    where?: ExercisePlanItemWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExercisePlanItems to fetch.
     */
    orderBy?: ExercisePlanItemOrderByWithRelationInput | ExercisePlanItemOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ExercisePlanItemWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExercisePlanItems from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExercisePlanItems.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ExercisePlanItems
    **/
    _count?: true | ExercisePlanItemCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ExercisePlanItemAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ExercisePlanItemSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ExercisePlanItemMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ExercisePlanItemMaxAggregateInputType
  }

  export type GetExercisePlanItemAggregateType<T extends ExercisePlanItemAggregateArgs> = {
        [P in keyof T & keyof AggregateExercisePlanItem]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateExercisePlanItem[P]>
      : GetScalarType<T[P], AggregateExercisePlanItem[P]>
  }




  export type ExercisePlanItemGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExercisePlanItemWhereInput
    orderBy?: ExercisePlanItemOrderByWithAggregationInput | ExercisePlanItemOrderByWithAggregationInput[]
    by: ExercisePlanItemScalarFieldEnum[] | ExercisePlanItemScalarFieldEnum
    having?: ExercisePlanItemScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ExercisePlanItemCountAggregateInputType | true
    _avg?: ExercisePlanItemAvgAggregateInputType
    _sum?: ExercisePlanItemSumAggregateInputType
    _min?: ExercisePlanItemMinAggregateInputType
    _max?: ExercisePlanItemMaxAggregateInputType
  }

  export type ExercisePlanItemGroupByOutputType = {
    id: string
    planId: string
    dayOfWeek: number
    order: number
    name: string
    exerciseId: string | null
    category: string
    muscleGroup: string | null
    sets: number | null
    reps: number | null
    durationMinutes: number | null
    calories: number | null
    notes: string | null
    completed: boolean
    completedAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: ExercisePlanItemCountAggregateOutputType | null
    _avg: ExercisePlanItemAvgAggregateOutputType | null
    _sum: ExercisePlanItemSumAggregateOutputType | null
    _min: ExercisePlanItemMinAggregateOutputType | null
    _max: ExercisePlanItemMaxAggregateOutputType | null
  }

  type GetExercisePlanItemGroupByPayload<T extends ExercisePlanItemGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ExercisePlanItemGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ExercisePlanItemGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ExercisePlanItemGroupByOutputType[P]>
            : GetScalarType<T[P], ExercisePlanItemGroupByOutputType[P]>
        }
      >
    >


  export type ExercisePlanItemSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    planId?: boolean
    dayOfWeek?: boolean
    order?: boolean
    name?: boolean
    exerciseId?: boolean
    category?: boolean
    muscleGroup?: boolean
    sets?: boolean
    reps?: boolean
    durationMinutes?: boolean
    calories?: boolean
    notes?: boolean
    completed?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    plan?: boolean | ExercisePlanDefaultArgs<ExtArgs>
    completions?: boolean | ExercisePlanItem$completionsArgs<ExtArgs>
    _count?: boolean | ExercisePlanItemCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exercisePlanItem"]>

  export type ExercisePlanItemSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    planId?: boolean
    dayOfWeek?: boolean
    order?: boolean
    name?: boolean
    exerciseId?: boolean
    category?: boolean
    muscleGroup?: boolean
    sets?: boolean
    reps?: boolean
    durationMinutes?: boolean
    calories?: boolean
    notes?: boolean
    completed?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    plan?: boolean | ExercisePlanDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exercisePlanItem"]>

  export type ExercisePlanItemSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    planId?: boolean
    dayOfWeek?: boolean
    order?: boolean
    name?: boolean
    exerciseId?: boolean
    category?: boolean
    muscleGroup?: boolean
    sets?: boolean
    reps?: boolean
    durationMinutes?: boolean
    calories?: boolean
    notes?: boolean
    completed?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    plan?: boolean | ExercisePlanDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exercisePlanItem"]>

  export type ExercisePlanItemSelectScalar = {
    id?: boolean
    planId?: boolean
    dayOfWeek?: boolean
    order?: boolean
    name?: boolean
    exerciseId?: boolean
    category?: boolean
    muscleGroup?: boolean
    sets?: boolean
    reps?: boolean
    durationMinutes?: boolean
    calories?: boolean
    notes?: boolean
    completed?: boolean
    completedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ExercisePlanItemOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "planId" | "dayOfWeek" | "order" | "name" | "exerciseId" | "category" | "muscleGroup" | "sets" | "reps" | "durationMinutes" | "calories" | "notes" | "completed" | "completedAt" | "createdAt" | "updatedAt", ExtArgs["result"]["exercisePlanItem"]>
  export type ExercisePlanItemInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    plan?: boolean | ExercisePlanDefaultArgs<ExtArgs>
    completions?: boolean | ExercisePlanItem$completionsArgs<ExtArgs>
    _count?: boolean | ExercisePlanItemCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type ExercisePlanItemIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    plan?: boolean | ExercisePlanDefaultArgs<ExtArgs>
  }
  export type ExercisePlanItemIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    plan?: boolean | ExercisePlanDefaultArgs<ExtArgs>
  }

  export type $ExercisePlanItemPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ExercisePlanItem"
    objects: {
      plan: Prisma.$ExercisePlanPayload<ExtArgs>
      completions: Prisma.$ExerciseCompletionPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      planId: string
      dayOfWeek: number
      order: number
      name: string
      exerciseId: string | null
      category: string
      muscleGroup: string | null
      sets: number | null
      reps: number | null
      durationMinutes: number | null
      calories: number | null
      notes: string | null
      completed: boolean
      completedAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["exercisePlanItem"]>
    composites: {}
  }

  type ExercisePlanItemGetPayload<S extends boolean | null | undefined | ExercisePlanItemDefaultArgs> = $Result.GetResult<Prisma.$ExercisePlanItemPayload, S>

  type ExercisePlanItemCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ExercisePlanItemFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ExercisePlanItemCountAggregateInputType | true
    }

  export interface ExercisePlanItemDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ExercisePlanItem'], meta: { name: 'ExercisePlanItem' } }
    /**
     * Find zero or one ExercisePlanItem that matches the filter.
     * @param {ExercisePlanItemFindUniqueArgs} args - Arguments to find a ExercisePlanItem
     * @example
     * // Get one ExercisePlanItem
     * const exercisePlanItem = await prisma.exercisePlanItem.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ExercisePlanItemFindUniqueArgs>(args: SelectSubset<T, ExercisePlanItemFindUniqueArgs<ExtArgs>>): Prisma__ExercisePlanItemClient<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ExercisePlanItem that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ExercisePlanItemFindUniqueOrThrowArgs} args - Arguments to find a ExercisePlanItem
     * @example
     * // Get one ExercisePlanItem
     * const exercisePlanItem = await prisma.exercisePlanItem.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ExercisePlanItemFindUniqueOrThrowArgs>(args: SelectSubset<T, ExercisePlanItemFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ExercisePlanItemClient<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ExercisePlanItem that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanItemFindFirstArgs} args - Arguments to find a ExercisePlanItem
     * @example
     * // Get one ExercisePlanItem
     * const exercisePlanItem = await prisma.exercisePlanItem.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ExercisePlanItemFindFirstArgs>(args?: SelectSubset<T, ExercisePlanItemFindFirstArgs<ExtArgs>>): Prisma__ExercisePlanItemClient<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ExercisePlanItem that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanItemFindFirstOrThrowArgs} args - Arguments to find a ExercisePlanItem
     * @example
     * // Get one ExercisePlanItem
     * const exercisePlanItem = await prisma.exercisePlanItem.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ExercisePlanItemFindFirstOrThrowArgs>(args?: SelectSubset<T, ExercisePlanItemFindFirstOrThrowArgs<ExtArgs>>): Prisma__ExercisePlanItemClient<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ExercisePlanItems that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanItemFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ExercisePlanItems
     * const exercisePlanItems = await prisma.exercisePlanItem.findMany()
     * 
     * // Get first 10 ExercisePlanItems
     * const exercisePlanItems = await prisma.exercisePlanItem.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const exercisePlanItemWithIdOnly = await prisma.exercisePlanItem.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ExercisePlanItemFindManyArgs>(args?: SelectSubset<T, ExercisePlanItemFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ExercisePlanItem.
     * @param {ExercisePlanItemCreateArgs} args - Arguments to create a ExercisePlanItem.
     * @example
     * // Create one ExercisePlanItem
     * const ExercisePlanItem = await prisma.exercisePlanItem.create({
     *   data: {
     *     // ... data to create a ExercisePlanItem
     *   }
     * })
     * 
     */
    create<T extends ExercisePlanItemCreateArgs>(args: SelectSubset<T, ExercisePlanItemCreateArgs<ExtArgs>>): Prisma__ExercisePlanItemClient<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ExercisePlanItems.
     * @param {ExercisePlanItemCreateManyArgs} args - Arguments to create many ExercisePlanItems.
     * @example
     * // Create many ExercisePlanItems
     * const exercisePlanItem = await prisma.exercisePlanItem.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ExercisePlanItemCreateManyArgs>(args?: SelectSubset<T, ExercisePlanItemCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ExercisePlanItems and returns the data saved in the database.
     * @param {ExercisePlanItemCreateManyAndReturnArgs} args - Arguments to create many ExercisePlanItems.
     * @example
     * // Create many ExercisePlanItems
     * const exercisePlanItem = await prisma.exercisePlanItem.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ExercisePlanItems and only return the `id`
     * const exercisePlanItemWithIdOnly = await prisma.exercisePlanItem.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ExercisePlanItemCreateManyAndReturnArgs>(args?: SelectSubset<T, ExercisePlanItemCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ExercisePlanItem.
     * @param {ExercisePlanItemDeleteArgs} args - Arguments to delete one ExercisePlanItem.
     * @example
     * // Delete one ExercisePlanItem
     * const ExercisePlanItem = await prisma.exercisePlanItem.delete({
     *   where: {
     *     // ... filter to delete one ExercisePlanItem
     *   }
     * })
     * 
     */
    delete<T extends ExercisePlanItemDeleteArgs>(args: SelectSubset<T, ExercisePlanItemDeleteArgs<ExtArgs>>): Prisma__ExercisePlanItemClient<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ExercisePlanItem.
     * @param {ExercisePlanItemUpdateArgs} args - Arguments to update one ExercisePlanItem.
     * @example
     * // Update one ExercisePlanItem
     * const exercisePlanItem = await prisma.exercisePlanItem.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ExercisePlanItemUpdateArgs>(args: SelectSubset<T, ExercisePlanItemUpdateArgs<ExtArgs>>): Prisma__ExercisePlanItemClient<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ExercisePlanItems.
     * @param {ExercisePlanItemDeleteManyArgs} args - Arguments to filter ExercisePlanItems to delete.
     * @example
     * // Delete a few ExercisePlanItems
     * const { count } = await prisma.exercisePlanItem.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ExercisePlanItemDeleteManyArgs>(args?: SelectSubset<T, ExercisePlanItemDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ExercisePlanItems.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanItemUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ExercisePlanItems
     * const exercisePlanItem = await prisma.exercisePlanItem.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ExercisePlanItemUpdateManyArgs>(args: SelectSubset<T, ExercisePlanItemUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ExercisePlanItems and returns the data updated in the database.
     * @param {ExercisePlanItemUpdateManyAndReturnArgs} args - Arguments to update many ExercisePlanItems.
     * @example
     * // Update many ExercisePlanItems
     * const exercisePlanItem = await prisma.exercisePlanItem.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ExercisePlanItems and only return the `id`
     * const exercisePlanItemWithIdOnly = await prisma.exercisePlanItem.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ExercisePlanItemUpdateManyAndReturnArgs>(args: SelectSubset<T, ExercisePlanItemUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ExercisePlanItem.
     * @param {ExercisePlanItemUpsertArgs} args - Arguments to update or create a ExercisePlanItem.
     * @example
     * // Update or create a ExercisePlanItem
     * const exercisePlanItem = await prisma.exercisePlanItem.upsert({
     *   create: {
     *     // ... data to create a ExercisePlanItem
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ExercisePlanItem we want to update
     *   }
     * })
     */
    upsert<T extends ExercisePlanItemUpsertArgs>(args: SelectSubset<T, ExercisePlanItemUpsertArgs<ExtArgs>>): Prisma__ExercisePlanItemClient<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ExercisePlanItems.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanItemCountArgs} args - Arguments to filter ExercisePlanItems to count.
     * @example
     * // Count the number of ExercisePlanItems
     * const count = await prisma.exercisePlanItem.count({
     *   where: {
     *     // ... the filter for the ExercisePlanItems we want to count
     *   }
     * })
    **/
    count<T extends ExercisePlanItemCountArgs>(
      args?: Subset<T, ExercisePlanItemCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ExercisePlanItemCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ExercisePlanItem.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanItemAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ExercisePlanItemAggregateArgs>(args: Subset<T, ExercisePlanItemAggregateArgs>): Prisma.PrismaPromise<GetExercisePlanItemAggregateType<T>>

    /**
     * Group by ExercisePlanItem.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExercisePlanItemGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ExercisePlanItemGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ExercisePlanItemGroupByArgs['orderBy'] }
        : { orderBy?: ExercisePlanItemGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ExercisePlanItemGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetExercisePlanItemGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ExercisePlanItem model
   */
  readonly fields: ExercisePlanItemFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ExercisePlanItem.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ExercisePlanItemClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    plan<T extends ExercisePlanDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ExercisePlanDefaultArgs<ExtArgs>>): Prisma__ExercisePlanClient<$Result.GetResult<Prisma.$ExercisePlanPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    completions<T extends ExercisePlanItem$completionsArgs<ExtArgs> = {}>(args?: Subset<T, ExercisePlanItem$completionsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ExercisePlanItem model
   */
  interface ExercisePlanItemFieldRefs {
    readonly id: FieldRef<"ExercisePlanItem", 'String'>
    readonly planId: FieldRef<"ExercisePlanItem", 'String'>
    readonly dayOfWeek: FieldRef<"ExercisePlanItem", 'Int'>
    readonly order: FieldRef<"ExercisePlanItem", 'Int'>
    readonly name: FieldRef<"ExercisePlanItem", 'String'>
    readonly exerciseId: FieldRef<"ExercisePlanItem", 'String'>
    readonly category: FieldRef<"ExercisePlanItem", 'String'>
    readonly muscleGroup: FieldRef<"ExercisePlanItem", 'String'>
    readonly sets: FieldRef<"ExercisePlanItem", 'Int'>
    readonly reps: FieldRef<"ExercisePlanItem", 'Int'>
    readonly durationMinutes: FieldRef<"ExercisePlanItem", 'Int'>
    readonly calories: FieldRef<"ExercisePlanItem", 'Int'>
    readonly notes: FieldRef<"ExercisePlanItem", 'String'>
    readonly completed: FieldRef<"ExercisePlanItem", 'Boolean'>
    readonly completedAt: FieldRef<"ExercisePlanItem", 'DateTime'>
    readonly createdAt: FieldRef<"ExercisePlanItem", 'DateTime'>
    readonly updatedAt: FieldRef<"ExercisePlanItem", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ExercisePlanItem findUnique
   */
  export type ExercisePlanItemFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlanItem to fetch.
     */
    where: ExercisePlanItemWhereUniqueInput
  }

  /**
   * ExercisePlanItem findUniqueOrThrow
   */
  export type ExercisePlanItemFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlanItem to fetch.
     */
    where: ExercisePlanItemWhereUniqueInput
  }

  /**
   * ExercisePlanItem findFirst
   */
  export type ExercisePlanItemFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlanItem to fetch.
     */
    where?: ExercisePlanItemWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExercisePlanItems to fetch.
     */
    orderBy?: ExercisePlanItemOrderByWithRelationInput | ExercisePlanItemOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ExercisePlanItems.
     */
    cursor?: ExercisePlanItemWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExercisePlanItems from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExercisePlanItems.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ExercisePlanItems.
     */
    distinct?: ExercisePlanItemScalarFieldEnum | ExercisePlanItemScalarFieldEnum[]
  }

  /**
   * ExercisePlanItem findFirstOrThrow
   */
  export type ExercisePlanItemFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlanItem to fetch.
     */
    where?: ExercisePlanItemWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExercisePlanItems to fetch.
     */
    orderBy?: ExercisePlanItemOrderByWithRelationInput | ExercisePlanItemOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ExercisePlanItems.
     */
    cursor?: ExercisePlanItemWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExercisePlanItems from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExercisePlanItems.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ExercisePlanItems.
     */
    distinct?: ExercisePlanItemScalarFieldEnum | ExercisePlanItemScalarFieldEnum[]
  }

  /**
   * ExercisePlanItem findMany
   */
  export type ExercisePlanItemFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    /**
     * Filter, which ExercisePlanItems to fetch.
     */
    where?: ExercisePlanItemWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExercisePlanItems to fetch.
     */
    orderBy?: ExercisePlanItemOrderByWithRelationInput | ExercisePlanItemOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ExercisePlanItems.
     */
    cursor?: ExercisePlanItemWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExercisePlanItems from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExercisePlanItems.
     */
    skip?: number
    distinct?: ExercisePlanItemScalarFieldEnum | ExercisePlanItemScalarFieldEnum[]
  }

  /**
   * ExercisePlanItem create
   */
  export type ExercisePlanItemCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    /**
     * The data needed to create a ExercisePlanItem.
     */
    data: XOR<ExercisePlanItemCreateInput, ExercisePlanItemUncheckedCreateInput>
  }

  /**
   * ExercisePlanItem createMany
   */
  export type ExercisePlanItemCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ExercisePlanItems.
     */
    data: ExercisePlanItemCreateManyInput | ExercisePlanItemCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ExercisePlanItem createManyAndReturn
   */
  export type ExercisePlanItemCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * The data used to create many ExercisePlanItems.
     */
    data: ExercisePlanItemCreateManyInput | ExercisePlanItemCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ExercisePlanItem update
   */
  export type ExercisePlanItemUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    /**
     * The data needed to update a ExercisePlanItem.
     */
    data: XOR<ExercisePlanItemUpdateInput, ExercisePlanItemUncheckedUpdateInput>
    /**
     * Choose, which ExercisePlanItem to update.
     */
    where: ExercisePlanItemWhereUniqueInput
  }

  /**
   * ExercisePlanItem updateMany
   */
  export type ExercisePlanItemUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ExercisePlanItems.
     */
    data: XOR<ExercisePlanItemUpdateManyMutationInput, ExercisePlanItemUncheckedUpdateManyInput>
    /**
     * Filter which ExercisePlanItems to update
     */
    where?: ExercisePlanItemWhereInput
    /**
     * Limit how many ExercisePlanItems to update.
     */
    limit?: number
  }

  /**
   * ExercisePlanItem updateManyAndReturn
   */
  export type ExercisePlanItemUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * The data used to update ExercisePlanItems.
     */
    data: XOR<ExercisePlanItemUpdateManyMutationInput, ExercisePlanItemUncheckedUpdateManyInput>
    /**
     * Filter which ExercisePlanItems to update
     */
    where?: ExercisePlanItemWhereInput
    /**
     * Limit how many ExercisePlanItems to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * ExercisePlanItem upsert
   */
  export type ExercisePlanItemUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    /**
     * The filter to search for the ExercisePlanItem to update in case it exists.
     */
    where: ExercisePlanItemWhereUniqueInput
    /**
     * In case the ExercisePlanItem found by the `where` argument doesn't exist, create a new ExercisePlanItem with this data.
     */
    create: XOR<ExercisePlanItemCreateInput, ExercisePlanItemUncheckedCreateInput>
    /**
     * In case the ExercisePlanItem was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ExercisePlanItemUpdateInput, ExercisePlanItemUncheckedUpdateInput>
  }

  /**
   * ExercisePlanItem delete
   */
  export type ExercisePlanItemDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
    /**
     * Filter which ExercisePlanItem to delete.
     */
    where: ExercisePlanItemWhereUniqueInput
  }

  /**
   * ExercisePlanItem deleteMany
   */
  export type ExercisePlanItemDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ExercisePlanItems to delete
     */
    where?: ExercisePlanItemWhereInput
    /**
     * Limit how many ExercisePlanItems to delete.
     */
    limit?: number
  }

  /**
   * ExercisePlanItem.completions
   */
  export type ExercisePlanItem$completionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    where?: ExerciseCompletionWhereInput
    orderBy?: ExerciseCompletionOrderByWithRelationInput | ExerciseCompletionOrderByWithRelationInput[]
    cursor?: ExerciseCompletionWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ExerciseCompletionScalarFieldEnum | ExerciseCompletionScalarFieldEnum[]
  }

  /**
   * ExercisePlanItem without action
   */
  export type ExercisePlanItemDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExercisePlanItem
     */
    select?: ExercisePlanItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExercisePlanItem
     */
    omit?: ExercisePlanItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExercisePlanItemInclude<ExtArgs> | null
  }


  /**
   * Model ExerciseCompletion
   */

  export type AggregateExerciseCompletion = {
    _count: ExerciseCompletionCountAggregateOutputType | null
    _min: ExerciseCompletionMinAggregateOutputType | null
    _max: ExerciseCompletionMaxAggregateOutputType | null
  }

  export type ExerciseCompletionMinAggregateOutputType = {
    id: string | null
    userId: string | null
    planItemId: string | null
    date: string | null
    completedAt: Date | null
  }

  export type ExerciseCompletionMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    planItemId: string | null
    date: string | null
    completedAt: Date | null
  }

  export type ExerciseCompletionCountAggregateOutputType = {
    id: number
    userId: number
    planItemId: number
    date: number
    completedAt: number
    _all: number
  }


  export type ExerciseCompletionMinAggregateInputType = {
    id?: true
    userId?: true
    planItemId?: true
    date?: true
    completedAt?: true
  }

  export type ExerciseCompletionMaxAggregateInputType = {
    id?: true
    userId?: true
    planItemId?: true
    date?: true
    completedAt?: true
  }

  export type ExerciseCompletionCountAggregateInputType = {
    id?: true
    userId?: true
    planItemId?: true
    date?: true
    completedAt?: true
    _all?: true
  }

  export type ExerciseCompletionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ExerciseCompletion to aggregate.
     */
    where?: ExerciseCompletionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExerciseCompletions to fetch.
     */
    orderBy?: ExerciseCompletionOrderByWithRelationInput | ExerciseCompletionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ExerciseCompletionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExerciseCompletions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExerciseCompletions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ExerciseCompletions
    **/
    _count?: true | ExerciseCompletionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ExerciseCompletionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ExerciseCompletionMaxAggregateInputType
  }

  export type GetExerciseCompletionAggregateType<T extends ExerciseCompletionAggregateArgs> = {
        [P in keyof T & keyof AggregateExerciseCompletion]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateExerciseCompletion[P]>
      : GetScalarType<T[P], AggregateExerciseCompletion[P]>
  }




  export type ExerciseCompletionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExerciseCompletionWhereInput
    orderBy?: ExerciseCompletionOrderByWithAggregationInput | ExerciseCompletionOrderByWithAggregationInput[]
    by: ExerciseCompletionScalarFieldEnum[] | ExerciseCompletionScalarFieldEnum
    having?: ExerciseCompletionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ExerciseCompletionCountAggregateInputType | true
    _min?: ExerciseCompletionMinAggregateInputType
    _max?: ExerciseCompletionMaxAggregateInputType
  }

  export type ExerciseCompletionGroupByOutputType = {
    id: string
    userId: string
    planItemId: string
    date: string
    completedAt: Date
    _count: ExerciseCompletionCountAggregateOutputType | null
    _min: ExerciseCompletionMinAggregateOutputType | null
    _max: ExerciseCompletionMaxAggregateOutputType | null
  }

  type GetExerciseCompletionGroupByPayload<T extends ExerciseCompletionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ExerciseCompletionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ExerciseCompletionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ExerciseCompletionGroupByOutputType[P]>
            : GetScalarType<T[P], ExerciseCompletionGroupByOutputType[P]>
        }
      >
    >


  export type ExerciseCompletionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    planItemId?: boolean
    date?: boolean
    completedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    planItem?: boolean | ExercisePlanItemDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exerciseCompletion"]>

  export type ExerciseCompletionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    planItemId?: boolean
    date?: boolean
    completedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    planItem?: boolean | ExercisePlanItemDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exerciseCompletion"]>

  export type ExerciseCompletionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    planItemId?: boolean
    date?: boolean
    completedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    planItem?: boolean | ExercisePlanItemDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exerciseCompletion"]>

  export type ExerciseCompletionSelectScalar = {
    id?: boolean
    userId?: boolean
    planItemId?: boolean
    date?: boolean
    completedAt?: boolean
  }

  export type ExerciseCompletionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "planItemId" | "date" | "completedAt", ExtArgs["result"]["exerciseCompletion"]>
  export type ExerciseCompletionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    planItem?: boolean | ExercisePlanItemDefaultArgs<ExtArgs>
  }
  export type ExerciseCompletionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    planItem?: boolean | ExercisePlanItemDefaultArgs<ExtArgs>
  }
  export type ExerciseCompletionIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    planItem?: boolean | ExercisePlanItemDefaultArgs<ExtArgs>
  }

  export type $ExerciseCompletionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ExerciseCompletion"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
      planItem: Prisma.$ExercisePlanItemPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      planItemId: string
      date: string
      completedAt: Date
    }, ExtArgs["result"]["exerciseCompletion"]>
    composites: {}
  }

  type ExerciseCompletionGetPayload<S extends boolean | null | undefined | ExerciseCompletionDefaultArgs> = $Result.GetResult<Prisma.$ExerciseCompletionPayload, S>

  type ExerciseCompletionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ExerciseCompletionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ExerciseCompletionCountAggregateInputType | true
    }

  export interface ExerciseCompletionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ExerciseCompletion'], meta: { name: 'ExerciseCompletion' } }
    /**
     * Find zero or one ExerciseCompletion that matches the filter.
     * @param {ExerciseCompletionFindUniqueArgs} args - Arguments to find a ExerciseCompletion
     * @example
     * // Get one ExerciseCompletion
     * const exerciseCompletion = await prisma.exerciseCompletion.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ExerciseCompletionFindUniqueArgs>(args: SelectSubset<T, ExerciseCompletionFindUniqueArgs<ExtArgs>>): Prisma__ExerciseCompletionClient<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ExerciseCompletion that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ExerciseCompletionFindUniqueOrThrowArgs} args - Arguments to find a ExerciseCompletion
     * @example
     * // Get one ExerciseCompletion
     * const exerciseCompletion = await prisma.exerciseCompletion.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ExerciseCompletionFindUniqueOrThrowArgs>(args: SelectSubset<T, ExerciseCompletionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ExerciseCompletionClient<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ExerciseCompletion that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseCompletionFindFirstArgs} args - Arguments to find a ExerciseCompletion
     * @example
     * // Get one ExerciseCompletion
     * const exerciseCompletion = await prisma.exerciseCompletion.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ExerciseCompletionFindFirstArgs>(args?: SelectSubset<T, ExerciseCompletionFindFirstArgs<ExtArgs>>): Prisma__ExerciseCompletionClient<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ExerciseCompletion that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseCompletionFindFirstOrThrowArgs} args - Arguments to find a ExerciseCompletion
     * @example
     * // Get one ExerciseCompletion
     * const exerciseCompletion = await prisma.exerciseCompletion.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ExerciseCompletionFindFirstOrThrowArgs>(args?: SelectSubset<T, ExerciseCompletionFindFirstOrThrowArgs<ExtArgs>>): Prisma__ExerciseCompletionClient<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ExerciseCompletions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseCompletionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ExerciseCompletions
     * const exerciseCompletions = await prisma.exerciseCompletion.findMany()
     * 
     * // Get first 10 ExerciseCompletions
     * const exerciseCompletions = await prisma.exerciseCompletion.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const exerciseCompletionWithIdOnly = await prisma.exerciseCompletion.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ExerciseCompletionFindManyArgs>(args?: SelectSubset<T, ExerciseCompletionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ExerciseCompletion.
     * @param {ExerciseCompletionCreateArgs} args - Arguments to create a ExerciseCompletion.
     * @example
     * // Create one ExerciseCompletion
     * const ExerciseCompletion = await prisma.exerciseCompletion.create({
     *   data: {
     *     // ... data to create a ExerciseCompletion
     *   }
     * })
     * 
     */
    create<T extends ExerciseCompletionCreateArgs>(args: SelectSubset<T, ExerciseCompletionCreateArgs<ExtArgs>>): Prisma__ExerciseCompletionClient<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ExerciseCompletions.
     * @param {ExerciseCompletionCreateManyArgs} args - Arguments to create many ExerciseCompletions.
     * @example
     * // Create many ExerciseCompletions
     * const exerciseCompletion = await prisma.exerciseCompletion.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ExerciseCompletionCreateManyArgs>(args?: SelectSubset<T, ExerciseCompletionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ExerciseCompletions and returns the data saved in the database.
     * @param {ExerciseCompletionCreateManyAndReturnArgs} args - Arguments to create many ExerciseCompletions.
     * @example
     * // Create many ExerciseCompletions
     * const exerciseCompletion = await prisma.exerciseCompletion.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ExerciseCompletions and only return the `id`
     * const exerciseCompletionWithIdOnly = await prisma.exerciseCompletion.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ExerciseCompletionCreateManyAndReturnArgs>(args?: SelectSubset<T, ExerciseCompletionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ExerciseCompletion.
     * @param {ExerciseCompletionDeleteArgs} args - Arguments to delete one ExerciseCompletion.
     * @example
     * // Delete one ExerciseCompletion
     * const ExerciseCompletion = await prisma.exerciseCompletion.delete({
     *   where: {
     *     // ... filter to delete one ExerciseCompletion
     *   }
     * })
     * 
     */
    delete<T extends ExerciseCompletionDeleteArgs>(args: SelectSubset<T, ExerciseCompletionDeleteArgs<ExtArgs>>): Prisma__ExerciseCompletionClient<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ExerciseCompletion.
     * @param {ExerciseCompletionUpdateArgs} args - Arguments to update one ExerciseCompletion.
     * @example
     * // Update one ExerciseCompletion
     * const exerciseCompletion = await prisma.exerciseCompletion.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ExerciseCompletionUpdateArgs>(args: SelectSubset<T, ExerciseCompletionUpdateArgs<ExtArgs>>): Prisma__ExerciseCompletionClient<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ExerciseCompletions.
     * @param {ExerciseCompletionDeleteManyArgs} args - Arguments to filter ExerciseCompletions to delete.
     * @example
     * // Delete a few ExerciseCompletions
     * const { count } = await prisma.exerciseCompletion.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ExerciseCompletionDeleteManyArgs>(args?: SelectSubset<T, ExerciseCompletionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ExerciseCompletions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseCompletionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ExerciseCompletions
     * const exerciseCompletion = await prisma.exerciseCompletion.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ExerciseCompletionUpdateManyArgs>(args: SelectSubset<T, ExerciseCompletionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ExerciseCompletions and returns the data updated in the database.
     * @param {ExerciseCompletionUpdateManyAndReturnArgs} args - Arguments to update many ExerciseCompletions.
     * @example
     * // Update many ExerciseCompletions
     * const exerciseCompletion = await prisma.exerciseCompletion.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ExerciseCompletions and only return the `id`
     * const exerciseCompletionWithIdOnly = await prisma.exerciseCompletion.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ExerciseCompletionUpdateManyAndReturnArgs>(args: SelectSubset<T, ExerciseCompletionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ExerciseCompletion.
     * @param {ExerciseCompletionUpsertArgs} args - Arguments to update or create a ExerciseCompletion.
     * @example
     * // Update or create a ExerciseCompletion
     * const exerciseCompletion = await prisma.exerciseCompletion.upsert({
     *   create: {
     *     // ... data to create a ExerciseCompletion
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ExerciseCompletion we want to update
     *   }
     * })
     */
    upsert<T extends ExerciseCompletionUpsertArgs>(args: SelectSubset<T, ExerciseCompletionUpsertArgs<ExtArgs>>): Prisma__ExerciseCompletionClient<$Result.GetResult<Prisma.$ExerciseCompletionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ExerciseCompletions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseCompletionCountArgs} args - Arguments to filter ExerciseCompletions to count.
     * @example
     * // Count the number of ExerciseCompletions
     * const count = await prisma.exerciseCompletion.count({
     *   where: {
     *     // ... the filter for the ExerciseCompletions we want to count
     *   }
     * })
    **/
    count<T extends ExerciseCompletionCountArgs>(
      args?: Subset<T, ExerciseCompletionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ExerciseCompletionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ExerciseCompletion.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseCompletionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ExerciseCompletionAggregateArgs>(args: Subset<T, ExerciseCompletionAggregateArgs>): Prisma.PrismaPromise<GetExerciseCompletionAggregateType<T>>

    /**
     * Group by ExerciseCompletion.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseCompletionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ExerciseCompletionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ExerciseCompletionGroupByArgs['orderBy'] }
        : { orderBy?: ExerciseCompletionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ExerciseCompletionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetExerciseCompletionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ExerciseCompletion model
   */
  readonly fields: ExerciseCompletionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ExerciseCompletion.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ExerciseCompletionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    planItem<T extends ExercisePlanItemDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ExercisePlanItemDefaultArgs<ExtArgs>>): Prisma__ExercisePlanItemClient<$Result.GetResult<Prisma.$ExercisePlanItemPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ExerciseCompletion model
   */
  interface ExerciseCompletionFieldRefs {
    readonly id: FieldRef<"ExerciseCompletion", 'String'>
    readonly userId: FieldRef<"ExerciseCompletion", 'String'>
    readonly planItemId: FieldRef<"ExerciseCompletion", 'String'>
    readonly date: FieldRef<"ExerciseCompletion", 'String'>
    readonly completedAt: FieldRef<"ExerciseCompletion", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ExerciseCompletion findUnique
   */
  export type ExerciseCompletionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseCompletion to fetch.
     */
    where: ExerciseCompletionWhereUniqueInput
  }

  /**
   * ExerciseCompletion findUniqueOrThrow
   */
  export type ExerciseCompletionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseCompletion to fetch.
     */
    where: ExerciseCompletionWhereUniqueInput
  }

  /**
   * ExerciseCompletion findFirst
   */
  export type ExerciseCompletionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseCompletion to fetch.
     */
    where?: ExerciseCompletionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExerciseCompletions to fetch.
     */
    orderBy?: ExerciseCompletionOrderByWithRelationInput | ExerciseCompletionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ExerciseCompletions.
     */
    cursor?: ExerciseCompletionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExerciseCompletions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExerciseCompletions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ExerciseCompletions.
     */
    distinct?: ExerciseCompletionScalarFieldEnum | ExerciseCompletionScalarFieldEnum[]
  }

  /**
   * ExerciseCompletion findFirstOrThrow
   */
  export type ExerciseCompletionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseCompletion to fetch.
     */
    where?: ExerciseCompletionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExerciseCompletions to fetch.
     */
    orderBy?: ExerciseCompletionOrderByWithRelationInput | ExerciseCompletionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ExerciseCompletions.
     */
    cursor?: ExerciseCompletionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExerciseCompletions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExerciseCompletions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ExerciseCompletions.
     */
    distinct?: ExerciseCompletionScalarFieldEnum | ExerciseCompletionScalarFieldEnum[]
  }

  /**
   * ExerciseCompletion findMany
   */
  export type ExerciseCompletionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseCompletions to fetch.
     */
    where?: ExerciseCompletionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExerciseCompletions to fetch.
     */
    orderBy?: ExerciseCompletionOrderByWithRelationInput | ExerciseCompletionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ExerciseCompletions.
     */
    cursor?: ExerciseCompletionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExerciseCompletions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExerciseCompletions.
     */
    skip?: number
    distinct?: ExerciseCompletionScalarFieldEnum | ExerciseCompletionScalarFieldEnum[]
  }

  /**
   * ExerciseCompletion create
   */
  export type ExerciseCompletionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    /**
     * The data needed to create a ExerciseCompletion.
     */
    data: XOR<ExerciseCompletionCreateInput, ExerciseCompletionUncheckedCreateInput>
  }

  /**
   * ExerciseCompletion createMany
   */
  export type ExerciseCompletionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ExerciseCompletions.
     */
    data: ExerciseCompletionCreateManyInput | ExerciseCompletionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ExerciseCompletion createManyAndReturn
   */
  export type ExerciseCompletionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * The data used to create many ExerciseCompletions.
     */
    data: ExerciseCompletionCreateManyInput | ExerciseCompletionCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ExerciseCompletion update
   */
  export type ExerciseCompletionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    /**
     * The data needed to update a ExerciseCompletion.
     */
    data: XOR<ExerciseCompletionUpdateInput, ExerciseCompletionUncheckedUpdateInput>
    /**
     * Choose, which ExerciseCompletion to update.
     */
    where: ExerciseCompletionWhereUniqueInput
  }

  /**
   * ExerciseCompletion updateMany
   */
  export type ExerciseCompletionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ExerciseCompletions.
     */
    data: XOR<ExerciseCompletionUpdateManyMutationInput, ExerciseCompletionUncheckedUpdateManyInput>
    /**
     * Filter which ExerciseCompletions to update
     */
    where?: ExerciseCompletionWhereInput
    /**
     * Limit how many ExerciseCompletions to update.
     */
    limit?: number
  }

  /**
   * ExerciseCompletion updateManyAndReturn
   */
  export type ExerciseCompletionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * The data used to update ExerciseCompletions.
     */
    data: XOR<ExerciseCompletionUpdateManyMutationInput, ExerciseCompletionUncheckedUpdateManyInput>
    /**
     * Filter which ExerciseCompletions to update
     */
    where?: ExerciseCompletionWhereInput
    /**
     * Limit how many ExerciseCompletions to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * ExerciseCompletion upsert
   */
  export type ExerciseCompletionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    /**
     * The filter to search for the ExerciseCompletion to update in case it exists.
     */
    where: ExerciseCompletionWhereUniqueInput
    /**
     * In case the ExerciseCompletion found by the `where` argument doesn't exist, create a new ExerciseCompletion with this data.
     */
    create: XOR<ExerciseCompletionCreateInput, ExerciseCompletionUncheckedCreateInput>
    /**
     * In case the ExerciseCompletion was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ExerciseCompletionUpdateInput, ExerciseCompletionUncheckedUpdateInput>
  }

  /**
   * ExerciseCompletion delete
   */
  export type ExerciseCompletionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
    /**
     * Filter which ExerciseCompletion to delete.
     */
    where: ExerciseCompletionWhereUniqueInput
  }

  /**
   * ExerciseCompletion deleteMany
   */
  export type ExerciseCompletionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ExerciseCompletions to delete
     */
    where?: ExerciseCompletionWhereInput
    /**
     * Limit how many ExerciseCompletions to delete.
     */
    limit?: number
  }

  /**
   * ExerciseCompletion without action
   */
  export type ExerciseCompletionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseCompletion
     */
    select?: ExerciseCompletionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseCompletion
     */
    omit?: ExerciseCompletionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseCompletionInclude<ExtArgs> | null
  }


  /**
   * Model ExerciseActivity
   */

  export type AggregateExerciseActivity = {
    _count: ExerciseActivityCountAggregateOutputType | null
    _avg: ExerciseActivityAvgAggregateOutputType | null
    _sum: ExerciseActivitySumAggregateOutputType | null
    _min: ExerciseActivityMinAggregateOutputType | null
    _max: ExerciseActivityMaxAggregateOutputType | null
  }

  export type ExerciseActivityAvgAggregateOutputType = {
    durationMinutes: number | null
  }

  export type ExerciseActivitySumAggregateOutputType = {
    durationMinutes: number | null
  }

  export type ExerciseActivityMinAggregateOutputType = {
    id: string | null
    userId: string | null
    date: string | null
    title: string | null
    durationMinutes: number | null
    intensity: string | null
    replacesPlan: boolean | null
    visualDataUrl: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ExerciseActivityMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    date: string | null
    title: string | null
    durationMinutes: number | null
    intensity: string | null
    replacesPlan: boolean | null
    visualDataUrl: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ExerciseActivityCountAggregateOutputType = {
    id: number
    userId: number
    date: number
    title: number
    durationMinutes: number
    intensity: number
    replacesPlan: number
    visualDataUrl: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ExerciseActivityAvgAggregateInputType = {
    durationMinutes?: true
  }

  export type ExerciseActivitySumAggregateInputType = {
    durationMinutes?: true
  }

  export type ExerciseActivityMinAggregateInputType = {
    id?: true
    userId?: true
    date?: true
    title?: true
    durationMinutes?: true
    intensity?: true
    replacesPlan?: true
    visualDataUrl?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ExerciseActivityMaxAggregateInputType = {
    id?: true
    userId?: true
    date?: true
    title?: true
    durationMinutes?: true
    intensity?: true
    replacesPlan?: true
    visualDataUrl?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ExerciseActivityCountAggregateInputType = {
    id?: true
    userId?: true
    date?: true
    title?: true
    durationMinutes?: true
    intensity?: true
    replacesPlan?: true
    visualDataUrl?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ExerciseActivityAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ExerciseActivity to aggregate.
     */
    where?: ExerciseActivityWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExerciseActivities to fetch.
     */
    orderBy?: ExerciseActivityOrderByWithRelationInput | ExerciseActivityOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ExerciseActivityWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExerciseActivities from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExerciseActivities.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ExerciseActivities
    **/
    _count?: true | ExerciseActivityCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ExerciseActivityAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ExerciseActivitySumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ExerciseActivityMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ExerciseActivityMaxAggregateInputType
  }

  export type GetExerciseActivityAggregateType<T extends ExerciseActivityAggregateArgs> = {
        [P in keyof T & keyof AggregateExerciseActivity]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateExerciseActivity[P]>
      : GetScalarType<T[P], AggregateExerciseActivity[P]>
  }




  export type ExerciseActivityGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ExerciseActivityWhereInput
    orderBy?: ExerciseActivityOrderByWithAggregationInput | ExerciseActivityOrderByWithAggregationInput[]
    by: ExerciseActivityScalarFieldEnum[] | ExerciseActivityScalarFieldEnum
    having?: ExerciseActivityScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ExerciseActivityCountAggregateInputType | true
    _avg?: ExerciseActivityAvgAggregateInputType
    _sum?: ExerciseActivitySumAggregateInputType
    _min?: ExerciseActivityMinAggregateInputType
    _max?: ExerciseActivityMaxAggregateInputType
  }

  export type ExerciseActivityGroupByOutputType = {
    id: string
    userId: string
    date: string
    title: string
    durationMinutes: number
    intensity: string | null
    replacesPlan: boolean
    visualDataUrl: string | null
    createdAt: Date
    updatedAt: Date
    _count: ExerciseActivityCountAggregateOutputType | null
    _avg: ExerciseActivityAvgAggregateOutputType | null
    _sum: ExerciseActivitySumAggregateOutputType | null
    _min: ExerciseActivityMinAggregateOutputType | null
    _max: ExerciseActivityMaxAggregateOutputType | null
  }

  type GetExerciseActivityGroupByPayload<T extends ExerciseActivityGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ExerciseActivityGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ExerciseActivityGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ExerciseActivityGroupByOutputType[P]>
            : GetScalarType<T[P], ExerciseActivityGroupByOutputType[P]>
        }
      >
    >


  export type ExerciseActivitySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    date?: boolean
    title?: boolean
    durationMinutes?: boolean
    intensity?: boolean
    replacesPlan?: boolean
    visualDataUrl?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exerciseActivity"]>

  export type ExerciseActivitySelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    date?: boolean
    title?: boolean
    durationMinutes?: boolean
    intensity?: boolean
    replacesPlan?: boolean
    visualDataUrl?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exerciseActivity"]>

  export type ExerciseActivitySelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    date?: boolean
    title?: boolean
    durationMinutes?: boolean
    intensity?: boolean
    replacesPlan?: boolean
    visualDataUrl?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["exerciseActivity"]>

  export type ExerciseActivitySelectScalar = {
    id?: boolean
    userId?: boolean
    date?: boolean
    title?: boolean
    durationMinutes?: boolean
    intensity?: boolean
    replacesPlan?: boolean
    visualDataUrl?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ExerciseActivityOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "date" | "title" | "durationMinutes" | "intensity" | "replacesPlan" | "visualDataUrl" | "createdAt" | "updatedAt", ExtArgs["result"]["exerciseActivity"]>
  export type ExerciseActivityInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type ExerciseActivityIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type ExerciseActivityIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $ExerciseActivityPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ExerciseActivity"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      date: string
      title: string
      durationMinutes: number
      intensity: string | null
      replacesPlan: boolean
      visualDataUrl: string | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["exerciseActivity"]>
    composites: {}
  }

  type ExerciseActivityGetPayload<S extends boolean | null | undefined | ExerciseActivityDefaultArgs> = $Result.GetResult<Prisma.$ExerciseActivityPayload, S>

  type ExerciseActivityCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ExerciseActivityFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ExerciseActivityCountAggregateInputType | true
    }

  export interface ExerciseActivityDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ExerciseActivity'], meta: { name: 'ExerciseActivity' } }
    /**
     * Find zero or one ExerciseActivity that matches the filter.
     * @param {ExerciseActivityFindUniqueArgs} args - Arguments to find a ExerciseActivity
     * @example
     * // Get one ExerciseActivity
     * const exerciseActivity = await prisma.exerciseActivity.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ExerciseActivityFindUniqueArgs>(args: SelectSubset<T, ExerciseActivityFindUniqueArgs<ExtArgs>>): Prisma__ExerciseActivityClient<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ExerciseActivity that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ExerciseActivityFindUniqueOrThrowArgs} args - Arguments to find a ExerciseActivity
     * @example
     * // Get one ExerciseActivity
     * const exerciseActivity = await prisma.exerciseActivity.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ExerciseActivityFindUniqueOrThrowArgs>(args: SelectSubset<T, ExerciseActivityFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ExerciseActivityClient<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ExerciseActivity that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseActivityFindFirstArgs} args - Arguments to find a ExerciseActivity
     * @example
     * // Get one ExerciseActivity
     * const exerciseActivity = await prisma.exerciseActivity.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ExerciseActivityFindFirstArgs>(args?: SelectSubset<T, ExerciseActivityFindFirstArgs<ExtArgs>>): Prisma__ExerciseActivityClient<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ExerciseActivity that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseActivityFindFirstOrThrowArgs} args - Arguments to find a ExerciseActivity
     * @example
     * // Get one ExerciseActivity
     * const exerciseActivity = await prisma.exerciseActivity.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ExerciseActivityFindFirstOrThrowArgs>(args?: SelectSubset<T, ExerciseActivityFindFirstOrThrowArgs<ExtArgs>>): Prisma__ExerciseActivityClient<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ExerciseActivities that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseActivityFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ExerciseActivities
     * const exerciseActivities = await prisma.exerciseActivity.findMany()
     * 
     * // Get first 10 ExerciseActivities
     * const exerciseActivities = await prisma.exerciseActivity.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const exerciseActivityWithIdOnly = await prisma.exerciseActivity.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ExerciseActivityFindManyArgs>(args?: SelectSubset<T, ExerciseActivityFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ExerciseActivity.
     * @param {ExerciseActivityCreateArgs} args - Arguments to create a ExerciseActivity.
     * @example
     * // Create one ExerciseActivity
     * const ExerciseActivity = await prisma.exerciseActivity.create({
     *   data: {
     *     // ... data to create a ExerciseActivity
     *   }
     * })
     * 
     */
    create<T extends ExerciseActivityCreateArgs>(args: SelectSubset<T, ExerciseActivityCreateArgs<ExtArgs>>): Prisma__ExerciseActivityClient<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ExerciseActivities.
     * @param {ExerciseActivityCreateManyArgs} args - Arguments to create many ExerciseActivities.
     * @example
     * // Create many ExerciseActivities
     * const exerciseActivity = await prisma.exerciseActivity.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ExerciseActivityCreateManyArgs>(args?: SelectSubset<T, ExerciseActivityCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ExerciseActivities and returns the data saved in the database.
     * @param {ExerciseActivityCreateManyAndReturnArgs} args - Arguments to create many ExerciseActivities.
     * @example
     * // Create many ExerciseActivities
     * const exerciseActivity = await prisma.exerciseActivity.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ExerciseActivities and only return the `id`
     * const exerciseActivityWithIdOnly = await prisma.exerciseActivity.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ExerciseActivityCreateManyAndReturnArgs>(args?: SelectSubset<T, ExerciseActivityCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ExerciseActivity.
     * @param {ExerciseActivityDeleteArgs} args - Arguments to delete one ExerciseActivity.
     * @example
     * // Delete one ExerciseActivity
     * const ExerciseActivity = await prisma.exerciseActivity.delete({
     *   where: {
     *     // ... filter to delete one ExerciseActivity
     *   }
     * })
     * 
     */
    delete<T extends ExerciseActivityDeleteArgs>(args: SelectSubset<T, ExerciseActivityDeleteArgs<ExtArgs>>): Prisma__ExerciseActivityClient<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ExerciseActivity.
     * @param {ExerciseActivityUpdateArgs} args - Arguments to update one ExerciseActivity.
     * @example
     * // Update one ExerciseActivity
     * const exerciseActivity = await prisma.exerciseActivity.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ExerciseActivityUpdateArgs>(args: SelectSubset<T, ExerciseActivityUpdateArgs<ExtArgs>>): Prisma__ExerciseActivityClient<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ExerciseActivities.
     * @param {ExerciseActivityDeleteManyArgs} args - Arguments to filter ExerciseActivities to delete.
     * @example
     * // Delete a few ExerciseActivities
     * const { count } = await prisma.exerciseActivity.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ExerciseActivityDeleteManyArgs>(args?: SelectSubset<T, ExerciseActivityDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ExerciseActivities.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseActivityUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ExerciseActivities
     * const exerciseActivity = await prisma.exerciseActivity.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ExerciseActivityUpdateManyArgs>(args: SelectSubset<T, ExerciseActivityUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ExerciseActivities and returns the data updated in the database.
     * @param {ExerciseActivityUpdateManyAndReturnArgs} args - Arguments to update many ExerciseActivities.
     * @example
     * // Update many ExerciseActivities
     * const exerciseActivity = await prisma.exerciseActivity.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ExerciseActivities and only return the `id`
     * const exerciseActivityWithIdOnly = await prisma.exerciseActivity.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ExerciseActivityUpdateManyAndReturnArgs>(args: SelectSubset<T, ExerciseActivityUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ExerciseActivity.
     * @param {ExerciseActivityUpsertArgs} args - Arguments to update or create a ExerciseActivity.
     * @example
     * // Update or create a ExerciseActivity
     * const exerciseActivity = await prisma.exerciseActivity.upsert({
     *   create: {
     *     // ... data to create a ExerciseActivity
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ExerciseActivity we want to update
     *   }
     * })
     */
    upsert<T extends ExerciseActivityUpsertArgs>(args: SelectSubset<T, ExerciseActivityUpsertArgs<ExtArgs>>): Prisma__ExerciseActivityClient<$Result.GetResult<Prisma.$ExerciseActivityPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ExerciseActivities.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseActivityCountArgs} args - Arguments to filter ExerciseActivities to count.
     * @example
     * // Count the number of ExerciseActivities
     * const count = await prisma.exerciseActivity.count({
     *   where: {
     *     // ... the filter for the ExerciseActivities we want to count
     *   }
     * })
    **/
    count<T extends ExerciseActivityCountArgs>(
      args?: Subset<T, ExerciseActivityCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ExerciseActivityCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ExerciseActivity.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseActivityAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ExerciseActivityAggregateArgs>(args: Subset<T, ExerciseActivityAggregateArgs>): Prisma.PrismaPromise<GetExerciseActivityAggregateType<T>>

    /**
     * Group by ExerciseActivity.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ExerciseActivityGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ExerciseActivityGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ExerciseActivityGroupByArgs['orderBy'] }
        : { orderBy?: ExerciseActivityGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ExerciseActivityGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetExerciseActivityGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ExerciseActivity model
   */
  readonly fields: ExerciseActivityFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ExerciseActivity.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ExerciseActivityClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ExerciseActivity model
   */
  interface ExerciseActivityFieldRefs {
    readonly id: FieldRef<"ExerciseActivity", 'String'>
    readonly userId: FieldRef<"ExerciseActivity", 'String'>
    readonly date: FieldRef<"ExerciseActivity", 'String'>
    readonly title: FieldRef<"ExerciseActivity", 'String'>
    readonly durationMinutes: FieldRef<"ExerciseActivity", 'Int'>
    readonly intensity: FieldRef<"ExerciseActivity", 'String'>
    readonly replacesPlan: FieldRef<"ExerciseActivity", 'Boolean'>
    readonly visualDataUrl: FieldRef<"ExerciseActivity", 'String'>
    readonly createdAt: FieldRef<"ExerciseActivity", 'DateTime'>
    readonly updatedAt: FieldRef<"ExerciseActivity", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ExerciseActivity findUnique
   */
  export type ExerciseActivityFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseActivity to fetch.
     */
    where: ExerciseActivityWhereUniqueInput
  }

  /**
   * ExerciseActivity findUniqueOrThrow
   */
  export type ExerciseActivityFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseActivity to fetch.
     */
    where: ExerciseActivityWhereUniqueInput
  }

  /**
   * ExerciseActivity findFirst
   */
  export type ExerciseActivityFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseActivity to fetch.
     */
    where?: ExerciseActivityWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExerciseActivities to fetch.
     */
    orderBy?: ExerciseActivityOrderByWithRelationInput | ExerciseActivityOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ExerciseActivities.
     */
    cursor?: ExerciseActivityWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExerciseActivities from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExerciseActivities.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ExerciseActivities.
     */
    distinct?: ExerciseActivityScalarFieldEnum | ExerciseActivityScalarFieldEnum[]
  }

  /**
   * ExerciseActivity findFirstOrThrow
   */
  export type ExerciseActivityFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseActivity to fetch.
     */
    where?: ExerciseActivityWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExerciseActivities to fetch.
     */
    orderBy?: ExerciseActivityOrderByWithRelationInput | ExerciseActivityOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ExerciseActivities.
     */
    cursor?: ExerciseActivityWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExerciseActivities from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExerciseActivities.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ExerciseActivities.
     */
    distinct?: ExerciseActivityScalarFieldEnum | ExerciseActivityScalarFieldEnum[]
  }

  /**
   * ExerciseActivity findMany
   */
  export type ExerciseActivityFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    /**
     * Filter, which ExerciseActivities to fetch.
     */
    where?: ExerciseActivityWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ExerciseActivities to fetch.
     */
    orderBy?: ExerciseActivityOrderByWithRelationInput | ExerciseActivityOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ExerciseActivities.
     */
    cursor?: ExerciseActivityWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ExerciseActivities from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ExerciseActivities.
     */
    skip?: number
    distinct?: ExerciseActivityScalarFieldEnum | ExerciseActivityScalarFieldEnum[]
  }

  /**
   * ExerciseActivity create
   */
  export type ExerciseActivityCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    /**
     * The data needed to create a ExerciseActivity.
     */
    data: XOR<ExerciseActivityCreateInput, ExerciseActivityUncheckedCreateInput>
  }

  /**
   * ExerciseActivity createMany
   */
  export type ExerciseActivityCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ExerciseActivities.
     */
    data: ExerciseActivityCreateManyInput | ExerciseActivityCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ExerciseActivity createManyAndReturn
   */
  export type ExerciseActivityCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * The data used to create many ExerciseActivities.
     */
    data: ExerciseActivityCreateManyInput | ExerciseActivityCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ExerciseActivity update
   */
  export type ExerciseActivityUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    /**
     * The data needed to update a ExerciseActivity.
     */
    data: XOR<ExerciseActivityUpdateInput, ExerciseActivityUncheckedUpdateInput>
    /**
     * Choose, which ExerciseActivity to update.
     */
    where: ExerciseActivityWhereUniqueInput
  }

  /**
   * ExerciseActivity updateMany
   */
  export type ExerciseActivityUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ExerciseActivities.
     */
    data: XOR<ExerciseActivityUpdateManyMutationInput, ExerciseActivityUncheckedUpdateManyInput>
    /**
     * Filter which ExerciseActivities to update
     */
    where?: ExerciseActivityWhereInput
    /**
     * Limit how many ExerciseActivities to update.
     */
    limit?: number
  }

  /**
   * ExerciseActivity updateManyAndReturn
   */
  export type ExerciseActivityUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * The data used to update ExerciseActivities.
     */
    data: XOR<ExerciseActivityUpdateManyMutationInput, ExerciseActivityUncheckedUpdateManyInput>
    /**
     * Filter which ExerciseActivities to update
     */
    where?: ExerciseActivityWhereInput
    /**
     * Limit how many ExerciseActivities to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * ExerciseActivity upsert
   */
  export type ExerciseActivityUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    /**
     * The filter to search for the ExerciseActivity to update in case it exists.
     */
    where: ExerciseActivityWhereUniqueInput
    /**
     * In case the ExerciseActivity found by the `where` argument doesn't exist, create a new ExerciseActivity with this data.
     */
    create: XOR<ExerciseActivityCreateInput, ExerciseActivityUncheckedCreateInput>
    /**
     * In case the ExerciseActivity was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ExerciseActivityUpdateInput, ExerciseActivityUncheckedUpdateInput>
  }

  /**
   * ExerciseActivity delete
   */
  export type ExerciseActivityDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
    /**
     * Filter which ExerciseActivity to delete.
     */
    where: ExerciseActivityWhereUniqueInput
  }

  /**
   * ExerciseActivity deleteMany
   */
  export type ExerciseActivityDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ExerciseActivities to delete
     */
    where?: ExerciseActivityWhereInput
    /**
     * Limit how many ExerciseActivities to delete.
     */
    limit?: number
  }

  /**
   * ExerciseActivity without action
   */
  export type ExerciseActivityDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ExerciseActivity
     */
    select?: ExerciseActivitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the ExerciseActivity
     */
    omit?: ExerciseActivityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ExerciseActivityInclude<ExtArgs> | null
  }


  /**
   * Model MealEntry
   */

  export type AggregateMealEntry = {
    _count: MealEntryCountAggregateOutputType | null
    _min: MealEntryMinAggregateOutputType | null
    _max: MealEntryMaxAggregateOutputType | null
  }

  export type MealEntryMinAggregateOutputType = {
    id: string | null
    userId: string | null
    date: string | null
    timestamp: Date | null
    slot: string | null
    title: string | null
    visualUrl: string | null
    visualMode: string | null
    chatNote: string | null
    reviewedAt: Date | null
    completed: boolean | null
    sourceEntryId: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type MealEntryMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    date: string | null
    timestamp: Date | null
    slot: string | null
    title: string | null
    visualUrl: string | null
    visualMode: string | null
    chatNote: string | null
    reviewedAt: Date | null
    completed: boolean | null
    sourceEntryId: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type MealEntryCountAggregateOutputType = {
    id: number
    userId: number
    date: number
    timestamp: number
    slot: number
    title: number
    ingredients: number
    macros: number
    assumptions: number
    visualUrl: number
    visualMode: number
    chatNote: number
    transcript: number
    reviewedAt: number
    completed: number
    sourceEntryId: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type MealEntryMinAggregateInputType = {
    id?: true
    userId?: true
    date?: true
    timestamp?: true
    slot?: true
    title?: true
    visualUrl?: true
    visualMode?: true
    chatNote?: true
    reviewedAt?: true
    completed?: true
    sourceEntryId?: true
    createdAt?: true
    updatedAt?: true
  }

  export type MealEntryMaxAggregateInputType = {
    id?: true
    userId?: true
    date?: true
    timestamp?: true
    slot?: true
    title?: true
    visualUrl?: true
    visualMode?: true
    chatNote?: true
    reviewedAt?: true
    completed?: true
    sourceEntryId?: true
    createdAt?: true
    updatedAt?: true
  }

  export type MealEntryCountAggregateInputType = {
    id?: true
    userId?: true
    date?: true
    timestamp?: true
    slot?: true
    title?: true
    ingredients?: true
    macros?: true
    assumptions?: true
    visualUrl?: true
    visualMode?: true
    chatNote?: true
    transcript?: true
    reviewedAt?: true
    completed?: true
    sourceEntryId?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type MealEntryAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MealEntry to aggregate.
     */
    where?: MealEntryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MealEntries to fetch.
     */
    orderBy?: MealEntryOrderByWithRelationInput | MealEntryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: MealEntryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MealEntries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MealEntries.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned MealEntries
    **/
    _count?: true | MealEntryCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: MealEntryMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: MealEntryMaxAggregateInputType
  }

  export type GetMealEntryAggregateType<T extends MealEntryAggregateArgs> = {
        [P in keyof T & keyof AggregateMealEntry]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateMealEntry[P]>
      : GetScalarType<T[P], AggregateMealEntry[P]>
  }




  export type MealEntryGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: MealEntryWhereInput
    orderBy?: MealEntryOrderByWithAggregationInput | MealEntryOrderByWithAggregationInput[]
    by: MealEntryScalarFieldEnum[] | MealEntryScalarFieldEnum
    having?: MealEntryScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: MealEntryCountAggregateInputType | true
    _min?: MealEntryMinAggregateInputType
    _max?: MealEntryMaxAggregateInputType
  }

  export type MealEntryGroupByOutputType = {
    id: string
    userId: string
    date: string
    timestamp: Date
    slot: string
    title: string
    ingredients: JsonValue
    macros: JsonValue
    assumptions: JsonValue | null
    visualUrl: string | null
    visualMode: string
    chatNote: string | null
    transcript: JsonValue | null
    reviewedAt: Date | null
    completed: boolean
    sourceEntryId: string | null
    createdAt: Date
    updatedAt: Date
    _count: MealEntryCountAggregateOutputType | null
    _min: MealEntryMinAggregateOutputType | null
    _max: MealEntryMaxAggregateOutputType | null
  }

  type GetMealEntryGroupByPayload<T extends MealEntryGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<MealEntryGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof MealEntryGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], MealEntryGroupByOutputType[P]>
            : GetScalarType<T[P], MealEntryGroupByOutputType[P]>
        }
      >
    >


  export type MealEntrySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    date?: boolean
    timestamp?: boolean
    slot?: boolean
    title?: boolean
    ingredients?: boolean
    macros?: boolean
    assumptions?: boolean
    visualUrl?: boolean
    visualMode?: boolean
    chatNote?: boolean
    transcript?: boolean
    reviewedAt?: boolean
    completed?: boolean
    sourceEntryId?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["mealEntry"]>

  export type MealEntrySelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    date?: boolean
    timestamp?: boolean
    slot?: boolean
    title?: boolean
    ingredients?: boolean
    macros?: boolean
    assumptions?: boolean
    visualUrl?: boolean
    visualMode?: boolean
    chatNote?: boolean
    transcript?: boolean
    reviewedAt?: boolean
    completed?: boolean
    sourceEntryId?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["mealEntry"]>

  export type MealEntrySelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    date?: boolean
    timestamp?: boolean
    slot?: boolean
    title?: boolean
    ingredients?: boolean
    macros?: boolean
    assumptions?: boolean
    visualUrl?: boolean
    visualMode?: boolean
    chatNote?: boolean
    transcript?: boolean
    reviewedAt?: boolean
    completed?: boolean
    sourceEntryId?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["mealEntry"]>

  export type MealEntrySelectScalar = {
    id?: boolean
    userId?: boolean
    date?: boolean
    timestamp?: boolean
    slot?: boolean
    title?: boolean
    ingredients?: boolean
    macros?: boolean
    assumptions?: boolean
    visualUrl?: boolean
    visualMode?: boolean
    chatNote?: boolean
    transcript?: boolean
    reviewedAt?: boolean
    completed?: boolean
    sourceEntryId?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type MealEntryOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "date" | "timestamp" | "slot" | "title" | "ingredients" | "macros" | "assumptions" | "visualUrl" | "visualMode" | "chatNote" | "transcript" | "reviewedAt" | "completed" | "sourceEntryId" | "createdAt" | "updatedAt", ExtArgs["result"]["mealEntry"]>
  export type MealEntryInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type MealEntryIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type MealEntryIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $MealEntryPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "MealEntry"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      date: string
      timestamp: Date
      slot: string
      title: string
      ingredients: Prisma.JsonValue
      macros: Prisma.JsonValue
      assumptions: Prisma.JsonValue | null
      visualUrl: string | null
      visualMode: string
      chatNote: string | null
      transcript: Prisma.JsonValue | null
      reviewedAt: Date | null
      completed: boolean
      sourceEntryId: string | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["mealEntry"]>
    composites: {}
  }

  type MealEntryGetPayload<S extends boolean | null | undefined | MealEntryDefaultArgs> = $Result.GetResult<Prisma.$MealEntryPayload, S>

  type MealEntryCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<MealEntryFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: MealEntryCountAggregateInputType | true
    }

  export interface MealEntryDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['MealEntry'], meta: { name: 'MealEntry' } }
    /**
     * Find zero or one MealEntry that matches the filter.
     * @param {MealEntryFindUniqueArgs} args - Arguments to find a MealEntry
     * @example
     * // Get one MealEntry
     * const mealEntry = await prisma.mealEntry.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends MealEntryFindUniqueArgs>(args: SelectSubset<T, MealEntryFindUniqueArgs<ExtArgs>>): Prisma__MealEntryClient<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one MealEntry that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {MealEntryFindUniqueOrThrowArgs} args - Arguments to find a MealEntry
     * @example
     * // Get one MealEntry
     * const mealEntry = await prisma.mealEntry.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends MealEntryFindUniqueOrThrowArgs>(args: SelectSubset<T, MealEntryFindUniqueOrThrowArgs<ExtArgs>>): Prisma__MealEntryClient<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first MealEntry that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MealEntryFindFirstArgs} args - Arguments to find a MealEntry
     * @example
     * // Get one MealEntry
     * const mealEntry = await prisma.mealEntry.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends MealEntryFindFirstArgs>(args?: SelectSubset<T, MealEntryFindFirstArgs<ExtArgs>>): Prisma__MealEntryClient<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first MealEntry that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MealEntryFindFirstOrThrowArgs} args - Arguments to find a MealEntry
     * @example
     * // Get one MealEntry
     * const mealEntry = await prisma.mealEntry.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends MealEntryFindFirstOrThrowArgs>(args?: SelectSubset<T, MealEntryFindFirstOrThrowArgs<ExtArgs>>): Prisma__MealEntryClient<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more MealEntries that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MealEntryFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all MealEntries
     * const mealEntries = await prisma.mealEntry.findMany()
     * 
     * // Get first 10 MealEntries
     * const mealEntries = await prisma.mealEntry.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const mealEntryWithIdOnly = await prisma.mealEntry.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends MealEntryFindManyArgs>(args?: SelectSubset<T, MealEntryFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a MealEntry.
     * @param {MealEntryCreateArgs} args - Arguments to create a MealEntry.
     * @example
     * // Create one MealEntry
     * const MealEntry = await prisma.mealEntry.create({
     *   data: {
     *     // ... data to create a MealEntry
     *   }
     * })
     * 
     */
    create<T extends MealEntryCreateArgs>(args: SelectSubset<T, MealEntryCreateArgs<ExtArgs>>): Prisma__MealEntryClient<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many MealEntries.
     * @param {MealEntryCreateManyArgs} args - Arguments to create many MealEntries.
     * @example
     * // Create many MealEntries
     * const mealEntry = await prisma.mealEntry.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends MealEntryCreateManyArgs>(args?: SelectSubset<T, MealEntryCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many MealEntries and returns the data saved in the database.
     * @param {MealEntryCreateManyAndReturnArgs} args - Arguments to create many MealEntries.
     * @example
     * // Create many MealEntries
     * const mealEntry = await prisma.mealEntry.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many MealEntries and only return the `id`
     * const mealEntryWithIdOnly = await prisma.mealEntry.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends MealEntryCreateManyAndReturnArgs>(args?: SelectSubset<T, MealEntryCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a MealEntry.
     * @param {MealEntryDeleteArgs} args - Arguments to delete one MealEntry.
     * @example
     * // Delete one MealEntry
     * const MealEntry = await prisma.mealEntry.delete({
     *   where: {
     *     // ... filter to delete one MealEntry
     *   }
     * })
     * 
     */
    delete<T extends MealEntryDeleteArgs>(args: SelectSubset<T, MealEntryDeleteArgs<ExtArgs>>): Prisma__MealEntryClient<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one MealEntry.
     * @param {MealEntryUpdateArgs} args - Arguments to update one MealEntry.
     * @example
     * // Update one MealEntry
     * const mealEntry = await prisma.mealEntry.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends MealEntryUpdateArgs>(args: SelectSubset<T, MealEntryUpdateArgs<ExtArgs>>): Prisma__MealEntryClient<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more MealEntries.
     * @param {MealEntryDeleteManyArgs} args - Arguments to filter MealEntries to delete.
     * @example
     * // Delete a few MealEntries
     * const { count } = await prisma.mealEntry.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends MealEntryDeleteManyArgs>(args?: SelectSubset<T, MealEntryDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MealEntries.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MealEntryUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many MealEntries
     * const mealEntry = await prisma.mealEntry.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends MealEntryUpdateManyArgs>(args: SelectSubset<T, MealEntryUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MealEntries and returns the data updated in the database.
     * @param {MealEntryUpdateManyAndReturnArgs} args - Arguments to update many MealEntries.
     * @example
     * // Update many MealEntries
     * const mealEntry = await prisma.mealEntry.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more MealEntries and only return the `id`
     * const mealEntryWithIdOnly = await prisma.mealEntry.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends MealEntryUpdateManyAndReturnArgs>(args: SelectSubset<T, MealEntryUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one MealEntry.
     * @param {MealEntryUpsertArgs} args - Arguments to update or create a MealEntry.
     * @example
     * // Update or create a MealEntry
     * const mealEntry = await prisma.mealEntry.upsert({
     *   create: {
     *     // ... data to create a MealEntry
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the MealEntry we want to update
     *   }
     * })
     */
    upsert<T extends MealEntryUpsertArgs>(args: SelectSubset<T, MealEntryUpsertArgs<ExtArgs>>): Prisma__MealEntryClient<$Result.GetResult<Prisma.$MealEntryPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of MealEntries.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MealEntryCountArgs} args - Arguments to filter MealEntries to count.
     * @example
     * // Count the number of MealEntries
     * const count = await prisma.mealEntry.count({
     *   where: {
     *     // ... the filter for the MealEntries we want to count
     *   }
     * })
    **/
    count<T extends MealEntryCountArgs>(
      args?: Subset<T, MealEntryCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], MealEntryCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a MealEntry.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MealEntryAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends MealEntryAggregateArgs>(args: Subset<T, MealEntryAggregateArgs>): Prisma.PrismaPromise<GetMealEntryAggregateType<T>>

    /**
     * Group by MealEntry.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MealEntryGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends MealEntryGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: MealEntryGroupByArgs['orderBy'] }
        : { orderBy?: MealEntryGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, MealEntryGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMealEntryGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the MealEntry model
   */
  readonly fields: MealEntryFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for MealEntry.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__MealEntryClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the MealEntry model
   */
  interface MealEntryFieldRefs {
    readonly id: FieldRef<"MealEntry", 'String'>
    readonly userId: FieldRef<"MealEntry", 'String'>
    readonly date: FieldRef<"MealEntry", 'String'>
    readonly timestamp: FieldRef<"MealEntry", 'DateTime'>
    readonly slot: FieldRef<"MealEntry", 'String'>
    readonly title: FieldRef<"MealEntry", 'String'>
    readonly ingredients: FieldRef<"MealEntry", 'Json'>
    readonly macros: FieldRef<"MealEntry", 'Json'>
    readonly assumptions: FieldRef<"MealEntry", 'Json'>
    readonly visualUrl: FieldRef<"MealEntry", 'String'>
    readonly visualMode: FieldRef<"MealEntry", 'String'>
    readonly chatNote: FieldRef<"MealEntry", 'String'>
    readonly transcript: FieldRef<"MealEntry", 'Json'>
    readonly reviewedAt: FieldRef<"MealEntry", 'DateTime'>
    readonly completed: FieldRef<"MealEntry", 'Boolean'>
    readonly sourceEntryId: FieldRef<"MealEntry", 'String'>
    readonly createdAt: FieldRef<"MealEntry", 'DateTime'>
    readonly updatedAt: FieldRef<"MealEntry", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * MealEntry findUnique
   */
  export type MealEntryFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    /**
     * Filter, which MealEntry to fetch.
     */
    where: MealEntryWhereUniqueInput
  }

  /**
   * MealEntry findUniqueOrThrow
   */
  export type MealEntryFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    /**
     * Filter, which MealEntry to fetch.
     */
    where: MealEntryWhereUniqueInput
  }

  /**
   * MealEntry findFirst
   */
  export type MealEntryFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    /**
     * Filter, which MealEntry to fetch.
     */
    where?: MealEntryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MealEntries to fetch.
     */
    orderBy?: MealEntryOrderByWithRelationInput | MealEntryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MealEntries.
     */
    cursor?: MealEntryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MealEntries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MealEntries.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MealEntries.
     */
    distinct?: MealEntryScalarFieldEnum | MealEntryScalarFieldEnum[]
  }

  /**
   * MealEntry findFirstOrThrow
   */
  export type MealEntryFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    /**
     * Filter, which MealEntry to fetch.
     */
    where?: MealEntryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MealEntries to fetch.
     */
    orderBy?: MealEntryOrderByWithRelationInput | MealEntryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MealEntries.
     */
    cursor?: MealEntryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MealEntries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MealEntries.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MealEntries.
     */
    distinct?: MealEntryScalarFieldEnum | MealEntryScalarFieldEnum[]
  }

  /**
   * MealEntry findMany
   */
  export type MealEntryFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    /**
     * Filter, which MealEntries to fetch.
     */
    where?: MealEntryWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MealEntries to fetch.
     */
    orderBy?: MealEntryOrderByWithRelationInput | MealEntryOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing MealEntries.
     */
    cursor?: MealEntryWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MealEntries from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MealEntries.
     */
    skip?: number
    distinct?: MealEntryScalarFieldEnum | MealEntryScalarFieldEnum[]
  }

  /**
   * MealEntry create
   */
  export type MealEntryCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    /**
     * The data needed to create a MealEntry.
     */
    data: XOR<MealEntryCreateInput, MealEntryUncheckedCreateInput>
  }

  /**
   * MealEntry createMany
   */
  export type MealEntryCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many MealEntries.
     */
    data: MealEntryCreateManyInput | MealEntryCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * MealEntry createManyAndReturn
   */
  export type MealEntryCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * The data used to create many MealEntries.
     */
    data: MealEntryCreateManyInput | MealEntryCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * MealEntry update
   */
  export type MealEntryUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    /**
     * The data needed to update a MealEntry.
     */
    data: XOR<MealEntryUpdateInput, MealEntryUncheckedUpdateInput>
    /**
     * Choose, which MealEntry to update.
     */
    where: MealEntryWhereUniqueInput
  }

  /**
   * MealEntry updateMany
   */
  export type MealEntryUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update MealEntries.
     */
    data: XOR<MealEntryUpdateManyMutationInput, MealEntryUncheckedUpdateManyInput>
    /**
     * Filter which MealEntries to update
     */
    where?: MealEntryWhereInput
    /**
     * Limit how many MealEntries to update.
     */
    limit?: number
  }

  /**
   * MealEntry updateManyAndReturn
   */
  export type MealEntryUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * The data used to update MealEntries.
     */
    data: XOR<MealEntryUpdateManyMutationInput, MealEntryUncheckedUpdateManyInput>
    /**
     * Filter which MealEntries to update
     */
    where?: MealEntryWhereInput
    /**
     * Limit how many MealEntries to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * MealEntry upsert
   */
  export type MealEntryUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    /**
     * The filter to search for the MealEntry to update in case it exists.
     */
    where: MealEntryWhereUniqueInput
    /**
     * In case the MealEntry found by the `where` argument doesn't exist, create a new MealEntry with this data.
     */
    create: XOR<MealEntryCreateInput, MealEntryUncheckedCreateInput>
    /**
     * In case the MealEntry was found with the provided `where` argument, update it with this data.
     */
    update: XOR<MealEntryUpdateInput, MealEntryUncheckedUpdateInput>
  }

  /**
   * MealEntry delete
   */
  export type MealEntryDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
    /**
     * Filter which MealEntry to delete.
     */
    where: MealEntryWhereUniqueInput
  }

  /**
   * MealEntry deleteMany
   */
  export type MealEntryDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MealEntries to delete
     */
    where?: MealEntryWhereInput
    /**
     * Limit how many MealEntries to delete.
     */
    limit?: number
  }

  /**
   * MealEntry without action
   */
  export type MealEntryDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MealEntry
     */
    select?: MealEntrySelect<ExtArgs> | null
    /**
     * Omit specific fields from the MealEntry
     */
    omit?: MealEntryOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MealEntryInclude<ExtArgs> | null
  }


  /**
   * Model UserPreference
   */

  export type AggregateUserPreference = {
    _count: UserPreferenceCountAggregateOutputType | null
    _avg: UserPreferenceAvgAggregateOutputType | null
    _sum: UserPreferenceSumAggregateOutputType | null
    _min: UserPreferenceMinAggregateOutputType | null
    _max: UserPreferenceMaxAggregateOutputType | null
  }

  export type UserPreferenceAvgAggregateOutputType = {
    weekStartDay: number | null
    dayCount: number | null
  }

  export type UserPreferenceSumAggregateOutputType = {
    weekStartDay: number | null
    dayCount: number | null
  }

  export type UserPreferenceMinAggregateOutputType = {
    id: string | null
    userId: string | null
    weekStartDay: number | null
    dayCount: number | null
    theme: string | null
    timezone: string | null
    emailRecap: boolean | null
    emailReminders: boolean | null
    mealSlots: string | null
    textSize: string | null
    highContrast: boolean | null
    reduceMotion: boolean | null
    underlineLinks: boolean | null
    strongFocus: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type UserPreferenceMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    weekStartDay: number | null
    dayCount: number | null
    theme: string | null
    timezone: string | null
    emailRecap: boolean | null
    emailReminders: boolean | null
    mealSlots: string | null
    textSize: string | null
    highContrast: boolean | null
    reduceMotion: boolean | null
    underlineLinks: boolean | null
    strongFocus: boolean | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type UserPreferenceCountAggregateOutputType = {
    id: number
    userId: number
    weekStartDay: number
    dayCount: number
    theme: number
    timezone: number
    emailRecap: number
    emailReminders: number
    mealSlots: number
    textSize: number
    highContrast: number
    reduceMotion: number
    underlineLinks: number
    strongFocus: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type UserPreferenceAvgAggregateInputType = {
    weekStartDay?: true
    dayCount?: true
  }

  export type UserPreferenceSumAggregateInputType = {
    weekStartDay?: true
    dayCount?: true
  }

  export type UserPreferenceMinAggregateInputType = {
    id?: true
    userId?: true
    weekStartDay?: true
    dayCount?: true
    theme?: true
    timezone?: true
    emailRecap?: true
    emailReminders?: true
    mealSlots?: true
    textSize?: true
    highContrast?: true
    reduceMotion?: true
    underlineLinks?: true
    strongFocus?: true
    createdAt?: true
    updatedAt?: true
  }

  export type UserPreferenceMaxAggregateInputType = {
    id?: true
    userId?: true
    weekStartDay?: true
    dayCount?: true
    theme?: true
    timezone?: true
    emailRecap?: true
    emailReminders?: true
    mealSlots?: true
    textSize?: true
    highContrast?: true
    reduceMotion?: true
    underlineLinks?: true
    strongFocus?: true
    createdAt?: true
    updatedAt?: true
  }

  export type UserPreferenceCountAggregateInputType = {
    id?: true
    userId?: true
    weekStartDay?: true
    dayCount?: true
    theme?: true
    timezone?: true
    emailRecap?: true
    emailReminders?: true
    mealSlots?: true
    textSize?: true
    highContrast?: true
    reduceMotion?: true
    underlineLinks?: true
    strongFocus?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type UserPreferenceAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which UserPreference to aggregate.
     */
    where?: UserPreferenceWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UserPreferences to fetch.
     */
    orderBy?: UserPreferenceOrderByWithRelationInput | UserPreferenceOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: UserPreferenceWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UserPreferences from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UserPreferences.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned UserPreferences
    **/
    _count?: true | UserPreferenceCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: UserPreferenceAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: UserPreferenceSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UserPreferenceMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UserPreferenceMaxAggregateInputType
  }

  export type GetUserPreferenceAggregateType<T extends UserPreferenceAggregateArgs> = {
        [P in keyof T & keyof AggregateUserPreference]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUserPreference[P]>
      : GetScalarType<T[P], AggregateUserPreference[P]>
  }




  export type UserPreferenceGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserPreferenceWhereInput
    orderBy?: UserPreferenceOrderByWithAggregationInput | UserPreferenceOrderByWithAggregationInput[]
    by: UserPreferenceScalarFieldEnum[] | UserPreferenceScalarFieldEnum
    having?: UserPreferenceScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UserPreferenceCountAggregateInputType | true
    _avg?: UserPreferenceAvgAggregateInputType
    _sum?: UserPreferenceSumAggregateInputType
    _min?: UserPreferenceMinAggregateInputType
    _max?: UserPreferenceMaxAggregateInputType
  }

  export type UserPreferenceGroupByOutputType = {
    id: string
    userId: string
    weekStartDay: number
    dayCount: number
    theme: string
    timezone: string
    emailRecap: boolean
    emailReminders: boolean
    mealSlots: string
    textSize: string
    highContrast: boolean
    reduceMotion: boolean
    underlineLinks: boolean
    strongFocus: boolean
    createdAt: Date
    updatedAt: Date
    _count: UserPreferenceCountAggregateOutputType | null
    _avg: UserPreferenceAvgAggregateOutputType | null
    _sum: UserPreferenceSumAggregateOutputType | null
    _min: UserPreferenceMinAggregateOutputType | null
    _max: UserPreferenceMaxAggregateOutputType | null
  }

  type GetUserPreferenceGroupByPayload<T extends UserPreferenceGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserPreferenceGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UserPreferenceGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UserPreferenceGroupByOutputType[P]>
            : GetScalarType<T[P], UserPreferenceGroupByOutputType[P]>
        }
      >
    >


  export type UserPreferenceSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    weekStartDay?: boolean
    dayCount?: boolean
    theme?: boolean
    timezone?: boolean
    emailRecap?: boolean
    emailReminders?: boolean
    mealSlots?: boolean
    textSize?: boolean
    highContrast?: boolean
    reduceMotion?: boolean
    underlineLinks?: boolean
    strongFocus?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["userPreference"]>

  export type UserPreferenceSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    weekStartDay?: boolean
    dayCount?: boolean
    theme?: boolean
    timezone?: boolean
    emailRecap?: boolean
    emailReminders?: boolean
    mealSlots?: boolean
    textSize?: boolean
    highContrast?: boolean
    reduceMotion?: boolean
    underlineLinks?: boolean
    strongFocus?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["userPreference"]>

  export type UserPreferenceSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    weekStartDay?: boolean
    dayCount?: boolean
    theme?: boolean
    timezone?: boolean
    emailRecap?: boolean
    emailReminders?: boolean
    mealSlots?: boolean
    textSize?: boolean
    highContrast?: boolean
    reduceMotion?: boolean
    underlineLinks?: boolean
    strongFocus?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["userPreference"]>

  export type UserPreferenceSelectScalar = {
    id?: boolean
    userId?: boolean
    weekStartDay?: boolean
    dayCount?: boolean
    theme?: boolean
    timezone?: boolean
    emailRecap?: boolean
    emailReminders?: boolean
    mealSlots?: boolean
    textSize?: boolean
    highContrast?: boolean
    reduceMotion?: boolean
    underlineLinks?: boolean
    strongFocus?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type UserPreferenceOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "weekStartDay" | "dayCount" | "theme" | "timezone" | "emailRecap" | "emailReminders" | "mealSlots" | "textSize" | "highContrast" | "reduceMotion" | "underlineLinks" | "strongFocus" | "createdAt" | "updatedAt", ExtArgs["result"]["userPreference"]>
  export type UserPreferenceInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type UserPreferenceIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type UserPreferenceIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $UserPreferencePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "UserPreference"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      weekStartDay: number
      dayCount: number
      theme: string
      timezone: string
      emailRecap: boolean
      emailReminders: boolean
      mealSlots: string
      textSize: string
      highContrast: boolean
      reduceMotion: boolean
      underlineLinks: boolean
      strongFocus: boolean
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["userPreference"]>
    composites: {}
  }

  type UserPreferenceGetPayload<S extends boolean | null | undefined | UserPreferenceDefaultArgs> = $Result.GetResult<Prisma.$UserPreferencePayload, S>

  type UserPreferenceCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<UserPreferenceFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: UserPreferenceCountAggregateInputType | true
    }

  export interface UserPreferenceDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['UserPreference'], meta: { name: 'UserPreference' } }
    /**
     * Find zero or one UserPreference that matches the filter.
     * @param {UserPreferenceFindUniqueArgs} args - Arguments to find a UserPreference
     * @example
     * // Get one UserPreference
     * const userPreference = await prisma.userPreference.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserPreferenceFindUniqueArgs>(args: SelectSubset<T, UserPreferenceFindUniqueArgs<ExtArgs>>): Prisma__UserPreferenceClient<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one UserPreference that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UserPreferenceFindUniqueOrThrowArgs} args - Arguments to find a UserPreference
     * @example
     * // Get one UserPreference
     * const userPreference = await prisma.userPreference.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserPreferenceFindUniqueOrThrowArgs>(args: SelectSubset<T, UserPreferenceFindUniqueOrThrowArgs<ExtArgs>>): Prisma__UserPreferenceClient<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first UserPreference that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceFindFirstArgs} args - Arguments to find a UserPreference
     * @example
     * // Get one UserPreference
     * const userPreference = await prisma.userPreference.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserPreferenceFindFirstArgs>(args?: SelectSubset<T, UserPreferenceFindFirstArgs<ExtArgs>>): Prisma__UserPreferenceClient<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first UserPreference that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceFindFirstOrThrowArgs} args - Arguments to find a UserPreference
     * @example
     * // Get one UserPreference
     * const userPreference = await prisma.userPreference.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserPreferenceFindFirstOrThrowArgs>(args?: SelectSubset<T, UserPreferenceFindFirstOrThrowArgs<ExtArgs>>): Prisma__UserPreferenceClient<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more UserPreferences that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all UserPreferences
     * const userPreferences = await prisma.userPreference.findMany()
     * 
     * // Get first 10 UserPreferences
     * const userPreferences = await prisma.userPreference.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const userPreferenceWithIdOnly = await prisma.userPreference.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends UserPreferenceFindManyArgs>(args?: SelectSubset<T, UserPreferenceFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a UserPreference.
     * @param {UserPreferenceCreateArgs} args - Arguments to create a UserPreference.
     * @example
     * // Create one UserPreference
     * const UserPreference = await prisma.userPreference.create({
     *   data: {
     *     // ... data to create a UserPreference
     *   }
     * })
     * 
     */
    create<T extends UserPreferenceCreateArgs>(args: SelectSubset<T, UserPreferenceCreateArgs<ExtArgs>>): Prisma__UserPreferenceClient<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many UserPreferences.
     * @param {UserPreferenceCreateManyArgs} args - Arguments to create many UserPreferences.
     * @example
     * // Create many UserPreferences
     * const userPreference = await prisma.userPreference.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends UserPreferenceCreateManyArgs>(args?: SelectSubset<T, UserPreferenceCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many UserPreferences and returns the data saved in the database.
     * @param {UserPreferenceCreateManyAndReturnArgs} args - Arguments to create many UserPreferences.
     * @example
     * // Create many UserPreferences
     * const userPreference = await prisma.userPreference.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many UserPreferences and only return the `id`
     * const userPreferenceWithIdOnly = await prisma.userPreference.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends UserPreferenceCreateManyAndReturnArgs>(args?: SelectSubset<T, UserPreferenceCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a UserPreference.
     * @param {UserPreferenceDeleteArgs} args - Arguments to delete one UserPreference.
     * @example
     * // Delete one UserPreference
     * const UserPreference = await prisma.userPreference.delete({
     *   where: {
     *     // ... filter to delete one UserPreference
     *   }
     * })
     * 
     */
    delete<T extends UserPreferenceDeleteArgs>(args: SelectSubset<T, UserPreferenceDeleteArgs<ExtArgs>>): Prisma__UserPreferenceClient<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one UserPreference.
     * @param {UserPreferenceUpdateArgs} args - Arguments to update one UserPreference.
     * @example
     * // Update one UserPreference
     * const userPreference = await prisma.userPreference.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends UserPreferenceUpdateArgs>(args: SelectSubset<T, UserPreferenceUpdateArgs<ExtArgs>>): Prisma__UserPreferenceClient<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more UserPreferences.
     * @param {UserPreferenceDeleteManyArgs} args - Arguments to filter UserPreferences to delete.
     * @example
     * // Delete a few UserPreferences
     * const { count } = await prisma.userPreference.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends UserPreferenceDeleteManyArgs>(args?: SelectSubset<T, UserPreferenceDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more UserPreferences.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many UserPreferences
     * const userPreference = await prisma.userPreference.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends UserPreferenceUpdateManyArgs>(args: SelectSubset<T, UserPreferenceUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more UserPreferences and returns the data updated in the database.
     * @param {UserPreferenceUpdateManyAndReturnArgs} args - Arguments to update many UserPreferences.
     * @example
     * // Update many UserPreferences
     * const userPreference = await prisma.userPreference.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more UserPreferences and only return the `id`
     * const userPreferenceWithIdOnly = await prisma.userPreference.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends UserPreferenceUpdateManyAndReturnArgs>(args: SelectSubset<T, UserPreferenceUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one UserPreference.
     * @param {UserPreferenceUpsertArgs} args - Arguments to update or create a UserPreference.
     * @example
     * // Update or create a UserPreference
     * const userPreference = await prisma.userPreference.upsert({
     *   create: {
     *     // ... data to create a UserPreference
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the UserPreference we want to update
     *   }
     * })
     */
    upsert<T extends UserPreferenceUpsertArgs>(args: SelectSubset<T, UserPreferenceUpsertArgs<ExtArgs>>): Prisma__UserPreferenceClient<$Result.GetResult<Prisma.$UserPreferencePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of UserPreferences.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceCountArgs} args - Arguments to filter UserPreferences to count.
     * @example
     * // Count the number of UserPreferences
     * const count = await prisma.userPreference.count({
     *   where: {
     *     // ... the filter for the UserPreferences we want to count
     *   }
     * })
    **/
    count<T extends UserPreferenceCountArgs>(
      args?: Subset<T, UserPreferenceCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UserPreferenceCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a UserPreference.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends UserPreferenceAggregateArgs>(args: Subset<T, UserPreferenceAggregateArgs>): Prisma.PrismaPromise<GetUserPreferenceAggregateType<T>>

    /**
     * Group by UserPreference.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserPreferenceGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends UserPreferenceGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: UserPreferenceGroupByArgs['orderBy'] }
        : { orderBy?: UserPreferenceGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, UserPreferenceGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUserPreferenceGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the UserPreference model
   */
  readonly fields: UserPreferenceFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for UserPreference.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserPreferenceClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the UserPreference model
   */
  interface UserPreferenceFieldRefs {
    readonly id: FieldRef<"UserPreference", 'String'>
    readonly userId: FieldRef<"UserPreference", 'String'>
    readonly weekStartDay: FieldRef<"UserPreference", 'Int'>
    readonly dayCount: FieldRef<"UserPreference", 'Int'>
    readonly theme: FieldRef<"UserPreference", 'String'>
    readonly timezone: FieldRef<"UserPreference", 'String'>
    readonly emailRecap: FieldRef<"UserPreference", 'Boolean'>
    readonly emailReminders: FieldRef<"UserPreference", 'Boolean'>
    readonly mealSlots: FieldRef<"UserPreference", 'String'>
    readonly textSize: FieldRef<"UserPreference", 'String'>
    readonly highContrast: FieldRef<"UserPreference", 'Boolean'>
    readonly reduceMotion: FieldRef<"UserPreference", 'Boolean'>
    readonly underlineLinks: FieldRef<"UserPreference", 'Boolean'>
    readonly strongFocus: FieldRef<"UserPreference", 'Boolean'>
    readonly createdAt: FieldRef<"UserPreference", 'DateTime'>
    readonly updatedAt: FieldRef<"UserPreference", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * UserPreference findUnique
   */
  export type UserPreferenceFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    /**
     * Filter, which UserPreference to fetch.
     */
    where: UserPreferenceWhereUniqueInput
  }

  /**
   * UserPreference findUniqueOrThrow
   */
  export type UserPreferenceFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    /**
     * Filter, which UserPreference to fetch.
     */
    where: UserPreferenceWhereUniqueInput
  }

  /**
   * UserPreference findFirst
   */
  export type UserPreferenceFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    /**
     * Filter, which UserPreference to fetch.
     */
    where?: UserPreferenceWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UserPreferences to fetch.
     */
    orderBy?: UserPreferenceOrderByWithRelationInput | UserPreferenceOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for UserPreferences.
     */
    cursor?: UserPreferenceWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UserPreferences from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UserPreferences.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of UserPreferences.
     */
    distinct?: UserPreferenceScalarFieldEnum | UserPreferenceScalarFieldEnum[]
  }

  /**
   * UserPreference findFirstOrThrow
   */
  export type UserPreferenceFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    /**
     * Filter, which UserPreference to fetch.
     */
    where?: UserPreferenceWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UserPreferences to fetch.
     */
    orderBy?: UserPreferenceOrderByWithRelationInput | UserPreferenceOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for UserPreferences.
     */
    cursor?: UserPreferenceWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UserPreferences from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UserPreferences.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of UserPreferences.
     */
    distinct?: UserPreferenceScalarFieldEnum | UserPreferenceScalarFieldEnum[]
  }

  /**
   * UserPreference findMany
   */
  export type UserPreferenceFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    /**
     * Filter, which UserPreferences to fetch.
     */
    where?: UserPreferenceWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UserPreferences to fetch.
     */
    orderBy?: UserPreferenceOrderByWithRelationInput | UserPreferenceOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing UserPreferences.
     */
    cursor?: UserPreferenceWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UserPreferences from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UserPreferences.
     */
    skip?: number
    distinct?: UserPreferenceScalarFieldEnum | UserPreferenceScalarFieldEnum[]
  }

  /**
   * UserPreference create
   */
  export type UserPreferenceCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    /**
     * The data needed to create a UserPreference.
     */
    data: XOR<UserPreferenceCreateInput, UserPreferenceUncheckedCreateInput>
  }

  /**
   * UserPreference createMany
   */
  export type UserPreferenceCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many UserPreferences.
     */
    data: UserPreferenceCreateManyInput | UserPreferenceCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * UserPreference createManyAndReturn
   */
  export type UserPreferenceCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * The data used to create many UserPreferences.
     */
    data: UserPreferenceCreateManyInput | UserPreferenceCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * UserPreference update
   */
  export type UserPreferenceUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    /**
     * The data needed to update a UserPreference.
     */
    data: XOR<UserPreferenceUpdateInput, UserPreferenceUncheckedUpdateInput>
    /**
     * Choose, which UserPreference to update.
     */
    where: UserPreferenceWhereUniqueInput
  }

  /**
   * UserPreference updateMany
   */
  export type UserPreferenceUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update UserPreferences.
     */
    data: XOR<UserPreferenceUpdateManyMutationInput, UserPreferenceUncheckedUpdateManyInput>
    /**
     * Filter which UserPreferences to update
     */
    where?: UserPreferenceWhereInput
    /**
     * Limit how many UserPreferences to update.
     */
    limit?: number
  }

  /**
   * UserPreference updateManyAndReturn
   */
  export type UserPreferenceUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * The data used to update UserPreferences.
     */
    data: XOR<UserPreferenceUpdateManyMutationInput, UserPreferenceUncheckedUpdateManyInput>
    /**
     * Filter which UserPreferences to update
     */
    where?: UserPreferenceWhereInput
    /**
     * Limit how many UserPreferences to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * UserPreference upsert
   */
  export type UserPreferenceUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    /**
     * The filter to search for the UserPreference to update in case it exists.
     */
    where: UserPreferenceWhereUniqueInput
    /**
     * In case the UserPreference found by the `where` argument doesn't exist, create a new UserPreference with this data.
     */
    create: XOR<UserPreferenceCreateInput, UserPreferenceUncheckedCreateInput>
    /**
     * In case the UserPreference was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserPreferenceUpdateInput, UserPreferenceUncheckedUpdateInput>
  }

  /**
   * UserPreference delete
   */
  export type UserPreferenceDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
    /**
     * Filter which UserPreference to delete.
     */
    where: UserPreferenceWhereUniqueInput
  }

  /**
   * UserPreference deleteMany
   */
  export type UserPreferenceDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which UserPreferences to delete
     */
    where?: UserPreferenceWhereInput
    /**
     * Limit how many UserPreferences to delete.
     */
    limit?: number
  }

  /**
   * UserPreference without action
   */
  export type UserPreferenceDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserPreference
     */
    select?: UserPreferenceSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserPreference
     */
    omit?: UserPreferenceOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserPreferenceInclude<ExtArgs> | null
  }


  /**
   * Model Progress
   */

  export type AggregateProgress = {
    _count: ProgressCountAggregateOutputType | null
    _avg: ProgressAvgAggregateOutputType | null
    _sum: ProgressSumAggregateOutputType | null
    _min: ProgressMinAggregateOutputType | null
    _max: ProgressMaxAggregateOutputType | null
  }

  export type ProgressAvgAggregateOutputType = {
    weight: number | null
    caloriesConsumed: number | null
  }

  export type ProgressSumAggregateOutputType = {
    weight: number | null
    caloriesConsumed: number | null
  }

  export type ProgressMinAggregateOutputType = {
    id: string | null
    userId: string | null
    date: Date | null
    weight: number | null
    notes: string | null
    createdAt: Date | null
    caloriesConsumed: number | null
  }

  export type ProgressMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    date: Date | null
    weight: number | null
    notes: string | null
    createdAt: Date | null
    caloriesConsumed: number | null
  }

  export type ProgressCountAggregateOutputType = {
    id: number
    userId: number
    date: number
    weight: number
    notes: number
    createdAt: number
    caloriesConsumed: number
    _all: number
  }


  export type ProgressAvgAggregateInputType = {
    weight?: true
    caloriesConsumed?: true
  }

  export type ProgressSumAggregateInputType = {
    weight?: true
    caloriesConsumed?: true
  }

  export type ProgressMinAggregateInputType = {
    id?: true
    userId?: true
    date?: true
    weight?: true
    notes?: true
    createdAt?: true
    caloriesConsumed?: true
  }

  export type ProgressMaxAggregateInputType = {
    id?: true
    userId?: true
    date?: true
    weight?: true
    notes?: true
    createdAt?: true
    caloriesConsumed?: true
  }

  export type ProgressCountAggregateInputType = {
    id?: true
    userId?: true
    date?: true
    weight?: true
    notes?: true
    createdAt?: true
    caloriesConsumed?: true
    _all?: true
  }

  export type ProgressAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Progress to aggregate.
     */
    where?: ProgressWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Progresses to fetch.
     */
    orderBy?: ProgressOrderByWithRelationInput | ProgressOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ProgressWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Progresses from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Progresses.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Progresses
    **/
    _count?: true | ProgressCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ProgressAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ProgressSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ProgressMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ProgressMaxAggregateInputType
  }

  export type GetProgressAggregateType<T extends ProgressAggregateArgs> = {
        [P in keyof T & keyof AggregateProgress]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateProgress[P]>
      : GetScalarType<T[P], AggregateProgress[P]>
  }




  export type ProgressGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ProgressWhereInput
    orderBy?: ProgressOrderByWithAggregationInput | ProgressOrderByWithAggregationInput[]
    by: ProgressScalarFieldEnum[] | ProgressScalarFieldEnum
    having?: ProgressScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ProgressCountAggregateInputType | true
    _avg?: ProgressAvgAggregateInputType
    _sum?: ProgressSumAggregateInputType
    _min?: ProgressMinAggregateInputType
    _max?: ProgressMaxAggregateInputType
  }

  export type ProgressGroupByOutputType = {
    id: string
    userId: string
    date: Date
    weight: number | null
    notes: string | null
    createdAt: Date
    caloriesConsumed: number | null
    _count: ProgressCountAggregateOutputType | null
    _avg: ProgressAvgAggregateOutputType | null
    _sum: ProgressSumAggregateOutputType | null
    _min: ProgressMinAggregateOutputType | null
    _max: ProgressMaxAggregateOutputType | null
  }

  type GetProgressGroupByPayload<T extends ProgressGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ProgressGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ProgressGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ProgressGroupByOutputType[P]>
            : GetScalarType<T[P], ProgressGroupByOutputType[P]>
        }
      >
    >


  export type ProgressSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    date?: boolean
    weight?: boolean
    notes?: boolean
    createdAt?: boolean
    caloriesConsumed?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["progress"]>

  export type ProgressSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    date?: boolean
    weight?: boolean
    notes?: boolean
    createdAt?: boolean
    caloriesConsumed?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["progress"]>

  export type ProgressSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    date?: boolean
    weight?: boolean
    notes?: boolean
    createdAt?: boolean
    caloriesConsumed?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["progress"]>

  export type ProgressSelectScalar = {
    id?: boolean
    userId?: boolean
    date?: boolean
    weight?: boolean
    notes?: boolean
    createdAt?: boolean
    caloriesConsumed?: boolean
  }

  export type ProgressOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "date" | "weight" | "notes" | "createdAt" | "caloriesConsumed", ExtArgs["result"]["progress"]>
  export type ProgressInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type ProgressIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type ProgressIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $ProgressPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Progress"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      date: Date
      weight: number | null
      notes: string | null
      createdAt: Date
      caloriesConsumed: number | null
    }, ExtArgs["result"]["progress"]>
    composites: {}
  }

  type ProgressGetPayload<S extends boolean | null | undefined | ProgressDefaultArgs> = $Result.GetResult<Prisma.$ProgressPayload, S>

  type ProgressCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ProgressFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ProgressCountAggregateInputType | true
    }

  export interface ProgressDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Progress'], meta: { name: 'Progress' } }
    /**
     * Find zero or one Progress that matches the filter.
     * @param {ProgressFindUniqueArgs} args - Arguments to find a Progress
     * @example
     * // Get one Progress
     * const progress = await prisma.progress.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ProgressFindUniqueArgs>(args: SelectSubset<T, ProgressFindUniqueArgs<ExtArgs>>): Prisma__ProgressClient<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Progress that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ProgressFindUniqueOrThrowArgs} args - Arguments to find a Progress
     * @example
     * // Get one Progress
     * const progress = await prisma.progress.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ProgressFindUniqueOrThrowArgs>(args: SelectSubset<T, ProgressFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ProgressClient<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Progress that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProgressFindFirstArgs} args - Arguments to find a Progress
     * @example
     * // Get one Progress
     * const progress = await prisma.progress.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ProgressFindFirstArgs>(args?: SelectSubset<T, ProgressFindFirstArgs<ExtArgs>>): Prisma__ProgressClient<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Progress that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProgressFindFirstOrThrowArgs} args - Arguments to find a Progress
     * @example
     * // Get one Progress
     * const progress = await prisma.progress.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ProgressFindFirstOrThrowArgs>(args?: SelectSubset<T, ProgressFindFirstOrThrowArgs<ExtArgs>>): Prisma__ProgressClient<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Progresses that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProgressFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Progresses
     * const progresses = await prisma.progress.findMany()
     * 
     * // Get first 10 Progresses
     * const progresses = await prisma.progress.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const progressWithIdOnly = await prisma.progress.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ProgressFindManyArgs>(args?: SelectSubset<T, ProgressFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Progress.
     * @param {ProgressCreateArgs} args - Arguments to create a Progress.
     * @example
     * // Create one Progress
     * const Progress = await prisma.progress.create({
     *   data: {
     *     // ... data to create a Progress
     *   }
     * })
     * 
     */
    create<T extends ProgressCreateArgs>(args: SelectSubset<T, ProgressCreateArgs<ExtArgs>>): Prisma__ProgressClient<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Progresses.
     * @param {ProgressCreateManyArgs} args - Arguments to create many Progresses.
     * @example
     * // Create many Progresses
     * const progress = await prisma.progress.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ProgressCreateManyArgs>(args?: SelectSubset<T, ProgressCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Progresses and returns the data saved in the database.
     * @param {ProgressCreateManyAndReturnArgs} args - Arguments to create many Progresses.
     * @example
     * // Create many Progresses
     * const progress = await prisma.progress.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Progresses and only return the `id`
     * const progressWithIdOnly = await prisma.progress.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ProgressCreateManyAndReturnArgs>(args?: SelectSubset<T, ProgressCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Progress.
     * @param {ProgressDeleteArgs} args - Arguments to delete one Progress.
     * @example
     * // Delete one Progress
     * const Progress = await prisma.progress.delete({
     *   where: {
     *     // ... filter to delete one Progress
     *   }
     * })
     * 
     */
    delete<T extends ProgressDeleteArgs>(args: SelectSubset<T, ProgressDeleteArgs<ExtArgs>>): Prisma__ProgressClient<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Progress.
     * @param {ProgressUpdateArgs} args - Arguments to update one Progress.
     * @example
     * // Update one Progress
     * const progress = await prisma.progress.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ProgressUpdateArgs>(args: SelectSubset<T, ProgressUpdateArgs<ExtArgs>>): Prisma__ProgressClient<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Progresses.
     * @param {ProgressDeleteManyArgs} args - Arguments to filter Progresses to delete.
     * @example
     * // Delete a few Progresses
     * const { count } = await prisma.progress.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ProgressDeleteManyArgs>(args?: SelectSubset<T, ProgressDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Progresses.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProgressUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Progresses
     * const progress = await prisma.progress.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ProgressUpdateManyArgs>(args: SelectSubset<T, ProgressUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Progresses and returns the data updated in the database.
     * @param {ProgressUpdateManyAndReturnArgs} args - Arguments to update many Progresses.
     * @example
     * // Update many Progresses
     * const progress = await prisma.progress.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Progresses and only return the `id`
     * const progressWithIdOnly = await prisma.progress.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ProgressUpdateManyAndReturnArgs>(args: SelectSubset<T, ProgressUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Progress.
     * @param {ProgressUpsertArgs} args - Arguments to update or create a Progress.
     * @example
     * // Update or create a Progress
     * const progress = await prisma.progress.upsert({
     *   create: {
     *     // ... data to create a Progress
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Progress we want to update
     *   }
     * })
     */
    upsert<T extends ProgressUpsertArgs>(args: SelectSubset<T, ProgressUpsertArgs<ExtArgs>>): Prisma__ProgressClient<$Result.GetResult<Prisma.$ProgressPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Progresses.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProgressCountArgs} args - Arguments to filter Progresses to count.
     * @example
     * // Count the number of Progresses
     * const count = await prisma.progress.count({
     *   where: {
     *     // ... the filter for the Progresses we want to count
     *   }
     * })
    **/
    count<T extends ProgressCountArgs>(
      args?: Subset<T, ProgressCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ProgressCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Progress.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProgressAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ProgressAggregateArgs>(args: Subset<T, ProgressAggregateArgs>): Prisma.PrismaPromise<GetProgressAggregateType<T>>

    /**
     * Group by Progress.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProgressGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ProgressGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ProgressGroupByArgs['orderBy'] }
        : { orderBy?: ProgressGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ProgressGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProgressGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Progress model
   */
  readonly fields: ProgressFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Progress.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ProgressClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Progress model
   */
  interface ProgressFieldRefs {
    readonly id: FieldRef<"Progress", 'String'>
    readonly userId: FieldRef<"Progress", 'String'>
    readonly date: FieldRef<"Progress", 'DateTime'>
    readonly weight: FieldRef<"Progress", 'Float'>
    readonly notes: FieldRef<"Progress", 'String'>
    readonly createdAt: FieldRef<"Progress", 'DateTime'>
    readonly caloriesConsumed: FieldRef<"Progress", 'Int'>
  }
    

  // Custom InputTypes
  /**
   * Progress findUnique
   */
  export type ProgressFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    /**
     * Filter, which Progress to fetch.
     */
    where: ProgressWhereUniqueInput
  }

  /**
   * Progress findUniqueOrThrow
   */
  export type ProgressFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    /**
     * Filter, which Progress to fetch.
     */
    where: ProgressWhereUniqueInput
  }

  /**
   * Progress findFirst
   */
  export type ProgressFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    /**
     * Filter, which Progress to fetch.
     */
    where?: ProgressWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Progresses to fetch.
     */
    orderBy?: ProgressOrderByWithRelationInput | ProgressOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Progresses.
     */
    cursor?: ProgressWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Progresses from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Progresses.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Progresses.
     */
    distinct?: ProgressScalarFieldEnum | ProgressScalarFieldEnum[]
  }

  /**
   * Progress findFirstOrThrow
   */
  export type ProgressFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    /**
     * Filter, which Progress to fetch.
     */
    where?: ProgressWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Progresses to fetch.
     */
    orderBy?: ProgressOrderByWithRelationInput | ProgressOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Progresses.
     */
    cursor?: ProgressWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Progresses from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Progresses.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Progresses.
     */
    distinct?: ProgressScalarFieldEnum | ProgressScalarFieldEnum[]
  }

  /**
   * Progress findMany
   */
  export type ProgressFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    /**
     * Filter, which Progresses to fetch.
     */
    where?: ProgressWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Progresses to fetch.
     */
    orderBy?: ProgressOrderByWithRelationInput | ProgressOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Progresses.
     */
    cursor?: ProgressWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Progresses from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Progresses.
     */
    skip?: number
    distinct?: ProgressScalarFieldEnum | ProgressScalarFieldEnum[]
  }

  /**
   * Progress create
   */
  export type ProgressCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    /**
     * The data needed to create a Progress.
     */
    data: XOR<ProgressCreateInput, ProgressUncheckedCreateInput>
  }

  /**
   * Progress createMany
   */
  export type ProgressCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Progresses.
     */
    data: ProgressCreateManyInput | ProgressCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Progress createManyAndReturn
   */
  export type ProgressCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * The data used to create many Progresses.
     */
    data: ProgressCreateManyInput | ProgressCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Progress update
   */
  export type ProgressUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    /**
     * The data needed to update a Progress.
     */
    data: XOR<ProgressUpdateInput, ProgressUncheckedUpdateInput>
    /**
     * Choose, which Progress to update.
     */
    where: ProgressWhereUniqueInput
  }

  /**
   * Progress updateMany
   */
  export type ProgressUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Progresses.
     */
    data: XOR<ProgressUpdateManyMutationInput, ProgressUncheckedUpdateManyInput>
    /**
     * Filter which Progresses to update
     */
    where?: ProgressWhereInput
    /**
     * Limit how many Progresses to update.
     */
    limit?: number
  }

  /**
   * Progress updateManyAndReturn
   */
  export type ProgressUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * The data used to update Progresses.
     */
    data: XOR<ProgressUpdateManyMutationInput, ProgressUncheckedUpdateManyInput>
    /**
     * Filter which Progresses to update
     */
    where?: ProgressWhereInput
    /**
     * Limit how many Progresses to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Progress upsert
   */
  export type ProgressUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    /**
     * The filter to search for the Progress to update in case it exists.
     */
    where: ProgressWhereUniqueInput
    /**
     * In case the Progress found by the `where` argument doesn't exist, create a new Progress with this data.
     */
    create: XOR<ProgressCreateInput, ProgressUncheckedCreateInput>
    /**
     * In case the Progress was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ProgressUpdateInput, ProgressUncheckedUpdateInput>
  }

  /**
   * Progress delete
   */
  export type ProgressDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
    /**
     * Filter which Progress to delete.
     */
    where: ProgressWhereUniqueInput
  }

  /**
   * Progress deleteMany
   */
  export type ProgressDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Progresses to delete
     */
    where?: ProgressWhereInput
    /**
     * Limit how many Progresses to delete.
     */
    limit?: number
  }

  /**
   * Progress without action
   */
  export type ProgressDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Progress
     */
    select?: ProgressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Progress
     */
    omit?: ProgressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ProgressInclude<ExtArgs> | null
  }


  /**
   * Model Notification
   */

  export type AggregateNotification = {
    _count: NotificationCountAggregateOutputType | null
    _min: NotificationMinAggregateOutputType | null
    _max: NotificationMaxAggregateOutputType | null
  }

  export type NotificationMinAggregateOutputType = {
    id: string | null
    userId: string | null
    type: string | null
    title: string | null
    body: string | null
    href: string | null
    readAt: Date | null
    dedupeKey: string | null
    createdAt: Date | null
  }

  export type NotificationMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    type: string | null
    title: string | null
    body: string | null
    href: string | null
    readAt: Date | null
    dedupeKey: string | null
    createdAt: Date | null
  }

  export type NotificationCountAggregateOutputType = {
    id: number
    userId: number
    type: number
    title: number
    body: number
    href: number
    readAt: number
    dedupeKey: number
    createdAt: number
    _all: number
  }


  export type NotificationMinAggregateInputType = {
    id?: true
    userId?: true
    type?: true
    title?: true
    body?: true
    href?: true
    readAt?: true
    dedupeKey?: true
    createdAt?: true
  }

  export type NotificationMaxAggregateInputType = {
    id?: true
    userId?: true
    type?: true
    title?: true
    body?: true
    href?: true
    readAt?: true
    dedupeKey?: true
    createdAt?: true
  }

  export type NotificationCountAggregateInputType = {
    id?: true
    userId?: true
    type?: true
    title?: true
    body?: true
    href?: true
    readAt?: true
    dedupeKey?: true
    createdAt?: true
    _all?: true
  }

  export type NotificationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Notification to aggregate.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Notifications
    **/
    _count?: true | NotificationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: NotificationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: NotificationMaxAggregateInputType
  }

  export type GetNotificationAggregateType<T extends NotificationAggregateArgs> = {
        [P in keyof T & keyof AggregateNotification]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateNotification[P]>
      : GetScalarType<T[P], AggregateNotification[P]>
  }




  export type NotificationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: NotificationWhereInput
    orderBy?: NotificationOrderByWithAggregationInput | NotificationOrderByWithAggregationInput[]
    by: NotificationScalarFieldEnum[] | NotificationScalarFieldEnum
    having?: NotificationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: NotificationCountAggregateInputType | true
    _min?: NotificationMinAggregateInputType
    _max?: NotificationMaxAggregateInputType
  }

  export type NotificationGroupByOutputType = {
    id: string
    userId: string
    type: string
    title: string
    body: string
    href: string | null
    readAt: Date | null
    dedupeKey: string | null
    createdAt: Date
    _count: NotificationCountAggregateOutputType | null
    _min: NotificationMinAggregateOutputType | null
    _max: NotificationMaxAggregateOutputType | null
  }

  type GetNotificationGroupByPayload<T extends NotificationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<NotificationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof NotificationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], NotificationGroupByOutputType[P]>
            : GetScalarType<T[P], NotificationGroupByOutputType[P]>
        }
      >
    >


  export type NotificationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    type?: boolean
    title?: boolean
    body?: boolean
    href?: boolean
    readAt?: boolean
    dedupeKey?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["notification"]>

  export type NotificationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    type?: boolean
    title?: boolean
    body?: boolean
    href?: boolean
    readAt?: boolean
    dedupeKey?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["notification"]>

  export type NotificationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    type?: boolean
    title?: boolean
    body?: boolean
    href?: boolean
    readAt?: boolean
    dedupeKey?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["notification"]>

  export type NotificationSelectScalar = {
    id?: boolean
    userId?: boolean
    type?: boolean
    title?: boolean
    body?: boolean
    href?: boolean
    readAt?: boolean
    dedupeKey?: boolean
    createdAt?: boolean
  }

  export type NotificationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "type" | "title" | "body" | "href" | "readAt" | "dedupeKey" | "createdAt", ExtArgs["result"]["notification"]>
  export type NotificationInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type NotificationIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type NotificationIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $NotificationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Notification"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      type: string
      title: string
      body: string
      href: string | null
      readAt: Date | null
      dedupeKey: string | null
      createdAt: Date
    }, ExtArgs["result"]["notification"]>
    composites: {}
  }

  type NotificationGetPayload<S extends boolean | null | undefined | NotificationDefaultArgs> = $Result.GetResult<Prisma.$NotificationPayload, S>

  type NotificationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<NotificationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: NotificationCountAggregateInputType | true
    }

  export interface NotificationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Notification'], meta: { name: 'Notification' } }
    /**
     * Find zero or one Notification that matches the filter.
     * @param {NotificationFindUniqueArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends NotificationFindUniqueArgs>(args: SelectSubset<T, NotificationFindUniqueArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Notification that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {NotificationFindUniqueOrThrowArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends NotificationFindUniqueOrThrowArgs>(args: SelectSubset<T, NotificationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Notification that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindFirstArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends NotificationFindFirstArgs>(args?: SelectSubset<T, NotificationFindFirstArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Notification that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindFirstOrThrowArgs} args - Arguments to find a Notification
     * @example
     * // Get one Notification
     * const notification = await prisma.notification.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends NotificationFindFirstOrThrowArgs>(args?: SelectSubset<T, NotificationFindFirstOrThrowArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Notifications that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Notifications
     * const notifications = await prisma.notification.findMany()
     * 
     * // Get first 10 Notifications
     * const notifications = await prisma.notification.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const notificationWithIdOnly = await prisma.notification.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends NotificationFindManyArgs>(args?: SelectSubset<T, NotificationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Notification.
     * @param {NotificationCreateArgs} args - Arguments to create a Notification.
     * @example
     * // Create one Notification
     * const Notification = await prisma.notification.create({
     *   data: {
     *     // ... data to create a Notification
     *   }
     * })
     * 
     */
    create<T extends NotificationCreateArgs>(args: SelectSubset<T, NotificationCreateArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Notifications.
     * @param {NotificationCreateManyArgs} args - Arguments to create many Notifications.
     * @example
     * // Create many Notifications
     * const notification = await prisma.notification.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends NotificationCreateManyArgs>(args?: SelectSubset<T, NotificationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Notifications and returns the data saved in the database.
     * @param {NotificationCreateManyAndReturnArgs} args - Arguments to create many Notifications.
     * @example
     * // Create many Notifications
     * const notification = await prisma.notification.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Notifications and only return the `id`
     * const notificationWithIdOnly = await prisma.notification.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends NotificationCreateManyAndReturnArgs>(args?: SelectSubset<T, NotificationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Notification.
     * @param {NotificationDeleteArgs} args - Arguments to delete one Notification.
     * @example
     * // Delete one Notification
     * const Notification = await prisma.notification.delete({
     *   where: {
     *     // ... filter to delete one Notification
     *   }
     * })
     * 
     */
    delete<T extends NotificationDeleteArgs>(args: SelectSubset<T, NotificationDeleteArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Notification.
     * @param {NotificationUpdateArgs} args - Arguments to update one Notification.
     * @example
     * // Update one Notification
     * const notification = await prisma.notification.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends NotificationUpdateArgs>(args: SelectSubset<T, NotificationUpdateArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Notifications.
     * @param {NotificationDeleteManyArgs} args - Arguments to filter Notifications to delete.
     * @example
     * // Delete a few Notifications
     * const { count } = await prisma.notification.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends NotificationDeleteManyArgs>(args?: SelectSubset<T, NotificationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Notifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Notifications
     * const notification = await prisma.notification.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends NotificationUpdateManyArgs>(args: SelectSubset<T, NotificationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Notifications and returns the data updated in the database.
     * @param {NotificationUpdateManyAndReturnArgs} args - Arguments to update many Notifications.
     * @example
     * // Update many Notifications
     * const notification = await prisma.notification.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Notifications and only return the `id`
     * const notificationWithIdOnly = await prisma.notification.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends NotificationUpdateManyAndReturnArgs>(args: SelectSubset<T, NotificationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Notification.
     * @param {NotificationUpsertArgs} args - Arguments to update or create a Notification.
     * @example
     * // Update or create a Notification
     * const notification = await prisma.notification.upsert({
     *   create: {
     *     // ... data to create a Notification
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Notification we want to update
     *   }
     * })
     */
    upsert<T extends NotificationUpsertArgs>(args: SelectSubset<T, NotificationUpsertArgs<ExtArgs>>): Prisma__NotificationClient<$Result.GetResult<Prisma.$NotificationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Notifications.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationCountArgs} args - Arguments to filter Notifications to count.
     * @example
     * // Count the number of Notifications
     * const count = await prisma.notification.count({
     *   where: {
     *     // ... the filter for the Notifications we want to count
     *   }
     * })
    **/
    count<T extends NotificationCountArgs>(
      args?: Subset<T, NotificationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], NotificationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Notification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends NotificationAggregateArgs>(args: Subset<T, NotificationAggregateArgs>): Prisma.PrismaPromise<GetNotificationAggregateType<T>>

    /**
     * Group by Notification.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {NotificationGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends NotificationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: NotificationGroupByArgs['orderBy'] }
        : { orderBy?: NotificationGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, NotificationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetNotificationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Notification model
   */
  readonly fields: NotificationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Notification.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__NotificationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Notification model
   */
  interface NotificationFieldRefs {
    readonly id: FieldRef<"Notification", 'String'>
    readonly userId: FieldRef<"Notification", 'String'>
    readonly type: FieldRef<"Notification", 'String'>
    readonly title: FieldRef<"Notification", 'String'>
    readonly body: FieldRef<"Notification", 'String'>
    readonly href: FieldRef<"Notification", 'String'>
    readonly readAt: FieldRef<"Notification", 'DateTime'>
    readonly dedupeKey: FieldRef<"Notification", 'String'>
    readonly createdAt: FieldRef<"Notification", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Notification findUnique
   */
  export type NotificationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification findUniqueOrThrow
   */
  export type NotificationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification findFirst
   */
  export type NotificationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Notifications.
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Notifications.
     */
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * Notification findFirstOrThrow
   */
  export type NotificationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notification to fetch.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Notifications.
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Notifications.
     */
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * Notification findMany
   */
  export type NotificationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter, which Notifications to fetch.
     */
    where?: NotificationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Notifications to fetch.
     */
    orderBy?: NotificationOrderByWithRelationInput | NotificationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Notifications.
     */
    cursor?: NotificationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Notifications from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Notifications.
     */
    skip?: number
    distinct?: NotificationScalarFieldEnum | NotificationScalarFieldEnum[]
  }

  /**
   * Notification create
   */
  export type NotificationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * The data needed to create a Notification.
     */
    data: XOR<NotificationCreateInput, NotificationUncheckedCreateInput>
  }

  /**
   * Notification createMany
   */
  export type NotificationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Notifications.
     */
    data: NotificationCreateManyInput | NotificationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Notification createManyAndReturn
   */
  export type NotificationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * The data used to create many Notifications.
     */
    data: NotificationCreateManyInput | NotificationCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Notification update
   */
  export type NotificationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * The data needed to update a Notification.
     */
    data: XOR<NotificationUpdateInput, NotificationUncheckedUpdateInput>
    /**
     * Choose, which Notification to update.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification updateMany
   */
  export type NotificationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Notifications.
     */
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyInput>
    /**
     * Filter which Notifications to update
     */
    where?: NotificationWhereInput
    /**
     * Limit how many Notifications to update.
     */
    limit?: number
  }

  /**
   * Notification updateManyAndReturn
   */
  export type NotificationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * The data used to update Notifications.
     */
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyInput>
    /**
     * Filter which Notifications to update
     */
    where?: NotificationWhereInput
    /**
     * Limit how many Notifications to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Notification upsert
   */
  export type NotificationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * The filter to search for the Notification to update in case it exists.
     */
    where: NotificationWhereUniqueInput
    /**
     * In case the Notification found by the `where` argument doesn't exist, create a new Notification with this data.
     */
    create: XOR<NotificationCreateInput, NotificationUncheckedCreateInput>
    /**
     * In case the Notification was found with the provided `where` argument, update it with this data.
     */
    update: XOR<NotificationUpdateInput, NotificationUncheckedUpdateInput>
  }

  /**
   * Notification delete
   */
  export type NotificationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
    /**
     * Filter which Notification to delete.
     */
    where: NotificationWhereUniqueInput
  }

  /**
   * Notification deleteMany
   */
  export type NotificationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Notifications to delete
     */
    where?: NotificationWhereInput
    /**
     * Limit how many Notifications to delete.
     */
    limit?: number
  }

  /**
   * Notification without action
   */
  export type NotificationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Notification
     */
    select?: NotificationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Notification
     */
    omit?: NotificationOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: NotificationInclude<ExtArgs> | null
  }


  /**
   * Model EmailLog
   */

  export type AggregateEmailLog = {
    _count: EmailLogCountAggregateOutputType | null
    _min: EmailLogMinAggregateOutputType | null
    _max: EmailLogMaxAggregateOutputType | null
  }

  export type EmailLogMinAggregateOutputType = {
    id: string | null
    userId: string | null
    type: string | null
    dedupeKey: string | null
    providerId: string | null
    sentAt: Date | null
  }

  export type EmailLogMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    type: string | null
    dedupeKey: string | null
    providerId: string | null
    sentAt: Date | null
  }

  export type EmailLogCountAggregateOutputType = {
    id: number
    userId: number
    type: number
    dedupeKey: number
    providerId: number
    sentAt: number
    _all: number
  }


  export type EmailLogMinAggregateInputType = {
    id?: true
    userId?: true
    type?: true
    dedupeKey?: true
    providerId?: true
    sentAt?: true
  }

  export type EmailLogMaxAggregateInputType = {
    id?: true
    userId?: true
    type?: true
    dedupeKey?: true
    providerId?: true
    sentAt?: true
  }

  export type EmailLogCountAggregateInputType = {
    id?: true
    userId?: true
    type?: true
    dedupeKey?: true
    providerId?: true
    sentAt?: true
    _all?: true
  }

  export type EmailLogAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EmailLog to aggregate.
     */
    where?: EmailLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailLogs to fetch.
     */
    orderBy?: EmailLogOrderByWithRelationInput | EmailLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: EmailLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned EmailLogs
    **/
    _count?: true | EmailLogCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: EmailLogMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: EmailLogMaxAggregateInputType
  }

  export type GetEmailLogAggregateType<T extends EmailLogAggregateArgs> = {
        [P in keyof T & keyof AggregateEmailLog]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateEmailLog[P]>
      : GetScalarType<T[P], AggregateEmailLog[P]>
  }




  export type EmailLogGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EmailLogWhereInput
    orderBy?: EmailLogOrderByWithAggregationInput | EmailLogOrderByWithAggregationInput[]
    by: EmailLogScalarFieldEnum[] | EmailLogScalarFieldEnum
    having?: EmailLogScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: EmailLogCountAggregateInputType | true
    _min?: EmailLogMinAggregateInputType
    _max?: EmailLogMaxAggregateInputType
  }

  export type EmailLogGroupByOutputType = {
    id: string
    userId: string
    type: string
    dedupeKey: string
    providerId: string | null
    sentAt: Date
    _count: EmailLogCountAggregateOutputType | null
    _min: EmailLogMinAggregateOutputType | null
    _max: EmailLogMaxAggregateOutputType | null
  }

  type GetEmailLogGroupByPayload<T extends EmailLogGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<EmailLogGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof EmailLogGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], EmailLogGroupByOutputType[P]>
            : GetScalarType<T[P], EmailLogGroupByOutputType[P]>
        }
      >
    >


  export type EmailLogSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    type?: boolean
    dedupeKey?: boolean
    providerId?: boolean
    sentAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["emailLog"]>

  export type EmailLogSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    type?: boolean
    dedupeKey?: boolean
    providerId?: boolean
    sentAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["emailLog"]>

  export type EmailLogSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    type?: boolean
    dedupeKey?: boolean
    providerId?: boolean
    sentAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["emailLog"]>

  export type EmailLogSelectScalar = {
    id?: boolean
    userId?: boolean
    type?: boolean
    dedupeKey?: boolean
    providerId?: boolean
    sentAt?: boolean
  }

  export type EmailLogOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "type" | "dedupeKey" | "providerId" | "sentAt", ExtArgs["result"]["emailLog"]>
  export type EmailLogInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type EmailLogIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type EmailLogIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $EmailLogPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "EmailLog"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      type: string
      dedupeKey: string
      providerId: string | null
      sentAt: Date
    }, ExtArgs["result"]["emailLog"]>
    composites: {}
  }

  type EmailLogGetPayload<S extends boolean | null | undefined | EmailLogDefaultArgs> = $Result.GetResult<Prisma.$EmailLogPayload, S>

  type EmailLogCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<EmailLogFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: EmailLogCountAggregateInputType | true
    }

  export interface EmailLogDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['EmailLog'], meta: { name: 'EmailLog' } }
    /**
     * Find zero or one EmailLog that matches the filter.
     * @param {EmailLogFindUniqueArgs} args - Arguments to find a EmailLog
     * @example
     * // Get one EmailLog
     * const emailLog = await prisma.emailLog.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends EmailLogFindUniqueArgs>(args: SelectSubset<T, EmailLogFindUniqueArgs<ExtArgs>>): Prisma__EmailLogClient<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one EmailLog that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {EmailLogFindUniqueOrThrowArgs} args - Arguments to find a EmailLog
     * @example
     * // Get one EmailLog
     * const emailLog = await prisma.emailLog.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends EmailLogFindUniqueOrThrowArgs>(args: SelectSubset<T, EmailLogFindUniqueOrThrowArgs<ExtArgs>>): Prisma__EmailLogClient<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EmailLog that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailLogFindFirstArgs} args - Arguments to find a EmailLog
     * @example
     * // Get one EmailLog
     * const emailLog = await prisma.emailLog.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends EmailLogFindFirstArgs>(args?: SelectSubset<T, EmailLogFindFirstArgs<ExtArgs>>): Prisma__EmailLogClient<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EmailLog that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailLogFindFirstOrThrowArgs} args - Arguments to find a EmailLog
     * @example
     * // Get one EmailLog
     * const emailLog = await prisma.emailLog.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends EmailLogFindFirstOrThrowArgs>(args?: SelectSubset<T, EmailLogFindFirstOrThrowArgs<ExtArgs>>): Prisma__EmailLogClient<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more EmailLogs that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailLogFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all EmailLogs
     * const emailLogs = await prisma.emailLog.findMany()
     * 
     * // Get first 10 EmailLogs
     * const emailLogs = await prisma.emailLog.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const emailLogWithIdOnly = await prisma.emailLog.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends EmailLogFindManyArgs>(args?: SelectSubset<T, EmailLogFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a EmailLog.
     * @param {EmailLogCreateArgs} args - Arguments to create a EmailLog.
     * @example
     * // Create one EmailLog
     * const EmailLog = await prisma.emailLog.create({
     *   data: {
     *     // ... data to create a EmailLog
     *   }
     * })
     * 
     */
    create<T extends EmailLogCreateArgs>(args: SelectSubset<T, EmailLogCreateArgs<ExtArgs>>): Prisma__EmailLogClient<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many EmailLogs.
     * @param {EmailLogCreateManyArgs} args - Arguments to create many EmailLogs.
     * @example
     * // Create many EmailLogs
     * const emailLog = await prisma.emailLog.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends EmailLogCreateManyArgs>(args?: SelectSubset<T, EmailLogCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many EmailLogs and returns the data saved in the database.
     * @param {EmailLogCreateManyAndReturnArgs} args - Arguments to create many EmailLogs.
     * @example
     * // Create many EmailLogs
     * const emailLog = await prisma.emailLog.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many EmailLogs and only return the `id`
     * const emailLogWithIdOnly = await prisma.emailLog.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends EmailLogCreateManyAndReturnArgs>(args?: SelectSubset<T, EmailLogCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a EmailLog.
     * @param {EmailLogDeleteArgs} args - Arguments to delete one EmailLog.
     * @example
     * // Delete one EmailLog
     * const EmailLog = await prisma.emailLog.delete({
     *   where: {
     *     // ... filter to delete one EmailLog
     *   }
     * })
     * 
     */
    delete<T extends EmailLogDeleteArgs>(args: SelectSubset<T, EmailLogDeleteArgs<ExtArgs>>): Prisma__EmailLogClient<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one EmailLog.
     * @param {EmailLogUpdateArgs} args - Arguments to update one EmailLog.
     * @example
     * // Update one EmailLog
     * const emailLog = await prisma.emailLog.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends EmailLogUpdateArgs>(args: SelectSubset<T, EmailLogUpdateArgs<ExtArgs>>): Prisma__EmailLogClient<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more EmailLogs.
     * @param {EmailLogDeleteManyArgs} args - Arguments to filter EmailLogs to delete.
     * @example
     * // Delete a few EmailLogs
     * const { count } = await prisma.emailLog.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends EmailLogDeleteManyArgs>(args?: SelectSubset<T, EmailLogDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EmailLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailLogUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many EmailLogs
     * const emailLog = await prisma.emailLog.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends EmailLogUpdateManyArgs>(args: SelectSubset<T, EmailLogUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EmailLogs and returns the data updated in the database.
     * @param {EmailLogUpdateManyAndReturnArgs} args - Arguments to update many EmailLogs.
     * @example
     * // Update many EmailLogs
     * const emailLog = await prisma.emailLog.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more EmailLogs and only return the `id`
     * const emailLogWithIdOnly = await prisma.emailLog.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends EmailLogUpdateManyAndReturnArgs>(args: SelectSubset<T, EmailLogUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one EmailLog.
     * @param {EmailLogUpsertArgs} args - Arguments to update or create a EmailLog.
     * @example
     * // Update or create a EmailLog
     * const emailLog = await prisma.emailLog.upsert({
     *   create: {
     *     // ... data to create a EmailLog
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the EmailLog we want to update
     *   }
     * })
     */
    upsert<T extends EmailLogUpsertArgs>(args: SelectSubset<T, EmailLogUpsertArgs<ExtArgs>>): Prisma__EmailLogClient<$Result.GetResult<Prisma.$EmailLogPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of EmailLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailLogCountArgs} args - Arguments to filter EmailLogs to count.
     * @example
     * // Count the number of EmailLogs
     * const count = await prisma.emailLog.count({
     *   where: {
     *     // ... the filter for the EmailLogs we want to count
     *   }
     * })
    **/
    count<T extends EmailLogCountArgs>(
      args?: Subset<T, EmailLogCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], EmailLogCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a EmailLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailLogAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends EmailLogAggregateArgs>(args: Subset<T, EmailLogAggregateArgs>): Prisma.PrismaPromise<GetEmailLogAggregateType<T>>

    /**
     * Group by EmailLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailLogGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends EmailLogGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: EmailLogGroupByArgs['orderBy'] }
        : { orderBy?: EmailLogGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, EmailLogGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEmailLogGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the EmailLog model
   */
  readonly fields: EmailLogFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for EmailLog.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__EmailLogClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the EmailLog model
   */
  interface EmailLogFieldRefs {
    readonly id: FieldRef<"EmailLog", 'String'>
    readonly userId: FieldRef<"EmailLog", 'String'>
    readonly type: FieldRef<"EmailLog", 'String'>
    readonly dedupeKey: FieldRef<"EmailLog", 'String'>
    readonly providerId: FieldRef<"EmailLog", 'String'>
    readonly sentAt: FieldRef<"EmailLog", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * EmailLog findUnique
   */
  export type EmailLogFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    /**
     * Filter, which EmailLog to fetch.
     */
    where: EmailLogWhereUniqueInput
  }

  /**
   * EmailLog findUniqueOrThrow
   */
  export type EmailLogFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    /**
     * Filter, which EmailLog to fetch.
     */
    where: EmailLogWhereUniqueInput
  }

  /**
   * EmailLog findFirst
   */
  export type EmailLogFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    /**
     * Filter, which EmailLog to fetch.
     */
    where?: EmailLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailLogs to fetch.
     */
    orderBy?: EmailLogOrderByWithRelationInput | EmailLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EmailLogs.
     */
    cursor?: EmailLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EmailLogs.
     */
    distinct?: EmailLogScalarFieldEnum | EmailLogScalarFieldEnum[]
  }

  /**
   * EmailLog findFirstOrThrow
   */
  export type EmailLogFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    /**
     * Filter, which EmailLog to fetch.
     */
    where?: EmailLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailLogs to fetch.
     */
    orderBy?: EmailLogOrderByWithRelationInput | EmailLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EmailLogs.
     */
    cursor?: EmailLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EmailLogs.
     */
    distinct?: EmailLogScalarFieldEnum | EmailLogScalarFieldEnum[]
  }

  /**
   * EmailLog findMany
   */
  export type EmailLogFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    /**
     * Filter, which EmailLogs to fetch.
     */
    where?: EmailLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailLogs to fetch.
     */
    orderBy?: EmailLogOrderByWithRelationInput | EmailLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing EmailLogs.
     */
    cursor?: EmailLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailLogs.
     */
    skip?: number
    distinct?: EmailLogScalarFieldEnum | EmailLogScalarFieldEnum[]
  }

  /**
   * EmailLog create
   */
  export type EmailLogCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    /**
     * The data needed to create a EmailLog.
     */
    data: XOR<EmailLogCreateInput, EmailLogUncheckedCreateInput>
  }

  /**
   * EmailLog createMany
   */
  export type EmailLogCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many EmailLogs.
     */
    data: EmailLogCreateManyInput | EmailLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * EmailLog createManyAndReturn
   */
  export type EmailLogCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * The data used to create many EmailLogs.
     */
    data: EmailLogCreateManyInput | EmailLogCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * EmailLog update
   */
  export type EmailLogUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    /**
     * The data needed to update a EmailLog.
     */
    data: XOR<EmailLogUpdateInput, EmailLogUncheckedUpdateInput>
    /**
     * Choose, which EmailLog to update.
     */
    where: EmailLogWhereUniqueInput
  }

  /**
   * EmailLog updateMany
   */
  export type EmailLogUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update EmailLogs.
     */
    data: XOR<EmailLogUpdateManyMutationInput, EmailLogUncheckedUpdateManyInput>
    /**
     * Filter which EmailLogs to update
     */
    where?: EmailLogWhereInput
    /**
     * Limit how many EmailLogs to update.
     */
    limit?: number
  }

  /**
   * EmailLog updateManyAndReturn
   */
  export type EmailLogUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * The data used to update EmailLogs.
     */
    data: XOR<EmailLogUpdateManyMutationInput, EmailLogUncheckedUpdateManyInput>
    /**
     * Filter which EmailLogs to update
     */
    where?: EmailLogWhereInput
    /**
     * Limit how many EmailLogs to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * EmailLog upsert
   */
  export type EmailLogUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    /**
     * The filter to search for the EmailLog to update in case it exists.
     */
    where: EmailLogWhereUniqueInput
    /**
     * In case the EmailLog found by the `where` argument doesn't exist, create a new EmailLog with this data.
     */
    create: XOR<EmailLogCreateInput, EmailLogUncheckedCreateInput>
    /**
     * In case the EmailLog was found with the provided `where` argument, update it with this data.
     */
    update: XOR<EmailLogUpdateInput, EmailLogUncheckedUpdateInput>
  }

  /**
   * EmailLog delete
   */
  export type EmailLogDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
    /**
     * Filter which EmailLog to delete.
     */
    where: EmailLogWhereUniqueInput
  }

  /**
   * EmailLog deleteMany
   */
  export type EmailLogDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EmailLogs to delete
     */
    where?: EmailLogWhereInput
    /**
     * Limit how many EmailLogs to delete.
     */
    limit?: number
  }

  /**
   * EmailLog without action
   */
  export type EmailLogDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailLog
     */
    select?: EmailLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailLog
     */
    omit?: EmailLogOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailLogInclude<ExtArgs> | null
  }


  /**
   * Model AppLog
   */

  export type AggregateAppLog = {
    _count: AppLogCountAggregateOutputType | null
    _avg: AppLogAvgAggregateOutputType | null
    _sum: AppLogSumAggregateOutputType | null
    _min: AppLogMinAggregateOutputType | null
    _max: AppLogMaxAggregateOutputType | null
  }

  export type AppLogAvgAggregateOutputType = {
    statusCode: number | null
    durationMs: number | null
  }

  export type AppLogSumAggregateOutputType = {
    statusCode: number | null
    durationMs: number | null
  }

  export type AppLogMinAggregateOutputType = {
    id: string | null
    level: string | null
    event: string | null
    scope: string | null
    message: string | null
    userId: string | null
    route: string | null
    method: string | null
    statusCode: number | null
    durationMs: number | null
    createdAt: Date | null
  }

  export type AppLogMaxAggregateOutputType = {
    id: string | null
    level: string | null
    event: string | null
    scope: string | null
    message: string | null
    userId: string | null
    route: string | null
    method: string | null
    statusCode: number | null
    durationMs: number | null
    createdAt: Date | null
  }

  export type AppLogCountAggregateOutputType = {
    id: number
    level: number
    event: number
    scope: number
    message: number
    context: number
    userId: number
    route: number
    method: number
    statusCode: number
    durationMs: number
    createdAt: number
    _all: number
  }


  export type AppLogAvgAggregateInputType = {
    statusCode?: true
    durationMs?: true
  }

  export type AppLogSumAggregateInputType = {
    statusCode?: true
    durationMs?: true
  }

  export type AppLogMinAggregateInputType = {
    id?: true
    level?: true
    event?: true
    scope?: true
    message?: true
    userId?: true
    route?: true
    method?: true
    statusCode?: true
    durationMs?: true
    createdAt?: true
  }

  export type AppLogMaxAggregateInputType = {
    id?: true
    level?: true
    event?: true
    scope?: true
    message?: true
    userId?: true
    route?: true
    method?: true
    statusCode?: true
    durationMs?: true
    createdAt?: true
  }

  export type AppLogCountAggregateInputType = {
    id?: true
    level?: true
    event?: true
    scope?: true
    message?: true
    context?: true
    userId?: true
    route?: true
    method?: true
    statusCode?: true
    durationMs?: true
    createdAt?: true
    _all?: true
  }

  export type AppLogAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AppLog to aggregate.
     */
    where?: AppLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AppLogs to fetch.
     */
    orderBy?: AppLogOrderByWithRelationInput | AppLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: AppLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AppLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AppLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned AppLogs
    **/
    _count?: true | AppLogCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: AppLogAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: AppLogSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: AppLogMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: AppLogMaxAggregateInputType
  }

  export type GetAppLogAggregateType<T extends AppLogAggregateArgs> = {
        [P in keyof T & keyof AggregateAppLog]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateAppLog[P]>
      : GetScalarType<T[P], AggregateAppLog[P]>
  }




  export type AppLogGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AppLogWhereInput
    orderBy?: AppLogOrderByWithAggregationInput | AppLogOrderByWithAggregationInput[]
    by: AppLogScalarFieldEnum[] | AppLogScalarFieldEnum
    having?: AppLogScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: AppLogCountAggregateInputType | true
    _avg?: AppLogAvgAggregateInputType
    _sum?: AppLogSumAggregateInputType
    _min?: AppLogMinAggregateInputType
    _max?: AppLogMaxAggregateInputType
  }

  export type AppLogGroupByOutputType = {
    id: string
    level: string
    event: string
    scope: string
    message: string
    context: JsonValue | null
    userId: string | null
    route: string | null
    method: string | null
    statusCode: number | null
    durationMs: number | null
    createdAt: Date
    _count: AppLogCountAggregateOutputType | null
    _avg: AppLogAvgAggregateOutputType | null
    _sum: AppLogSumAggregateOutputType | null
    _min: AppLogMinAggregateOutputType | null
    _max: AppLogMaxAggregateOutputType | null
  }

  type GetAppLogGroupByPayload<T extends AppLogGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<AppLogGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof AppLogGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], AppLogGroupByOutputType[P]>
            : GetScalarType<T[P], AppLogGroupByOutputType[P]>
        }
      >
    >


  export type AppLogSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    level?: boolean
    event?: boolean
    scope?: boolean
    message?: boolean
    context?: boolean
    userId?: boolean
    route?: boolean
    method?: boolean
    statusCode?: boolean
    durationMs?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["appLog"]>

  export type AppLogSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    level?: boolean
    event?: boolean
    scope?: boolean
    message?: boolean
    context?: boolean
    userId?: boolean
    route?: boolean
    method?: boolean
    statusCode?: boolean
    durationMs?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["appLog"]>

  export type AppLogSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    level?: boolean
    event?: boolean
    scope?: boolean
    message?: boolean
    context?: boolean
    userId?: boolean
    route?: boolean
    method?: boolean
    statusCode?: boolean
    durationMs?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["appLog"]>

  export type AppLogSelectScalar = {
    id?: boolean
    level?: boolean
    event?: boolean
    scope?: boolean
    message?: boolean
    context?: boolean
    userId?: boolean
    route?: boolean
    method?: boolean
    statusCode?: boolean
    durationMs?: boolean
    createdAt?: boolean
  }

  export type AppLogOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "level" | "event" | "scope" | "message" | "context" | "userId" | "route" | "method" | "statusCode" | "durationMs" | "createdAt", ExtArgs["result"]["appLog"]>

  export type $AppLogPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "AppLog"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      level: string
      event: string
      scope: string
      message: string
      context: Prisma.JsonValue | null
      userId: string | null
      route: string | null
      method: string | null
      statusCode: number | null
      durationMs: number | null
      createdAt: Date
    }, ExtArgs["result"]["appLog"]>
    composites: {}
  }

  type AppLogGetPayload<S extends boolean | null | undefined | AppLogDefaultArgs> = $Result.GetResult<Prisma.$AppLogPayload, S>

  type AppLogCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<AppLogFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: AppLogCountAggregateInputType | true
    }

  export interface AppLogDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['AppLog'], meta: { name: 'AppLog' } }
    /**
     * Find zero or one AppLog that matches the filter.
     * @param {AppLogFindUniqueArgs} args - Arguments to find a AppLog
     * @example
     * // Get one AppLog
     * const appLog = await prisma.appLog.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends AppLogFindUniqueArgs>(args: SelectSubset<T, AppLogFindUniqueArgs<ExtArgs>>): Prisma__AppLogClient<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one AppLog that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {AppLogFindUniqueOrThrowArgs} args - Arguments to find a AppLog
     * @example
     * // Get one AppLog
     * const appLog = await prisma.appLog.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends AppLogFindUniqueOrThrowArgs>(args: SelectSubset<T, AppLogFindUniqueOrThrowArgs<ExtArgs>>): Prisma__AppLogClient<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AppLog that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AppLogFindFirstArgs} args - Arguments to find a AppLog
     * @example
     * // Get one AppLog
     * const appLog = await prisma.appLog.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends AppLogFindFirstArgs>(args?: SelectSubset<T, AppLogFindFirstArgs<ExtArgs>>): Prisma__AppLogClient<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AppLog that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AppLogFindFirstOrThrowArgs} args - Arguments to find a AppLog
     * @example
     * // Get one AppLog
     * const appLog = await prisma.appLog.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends AppLogFindFirstOrThrowArgs>(args?: SelectSubset<T, AppLogFindFirstOrThrowArgs<ExtArgs>>): Prisma__AppLogClient<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more AppLogs that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AppLogFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all AppLogs
     * const appLogs = await prisma.appLog.findMany()
     * 
     * // Get first 10 AppLogs
     * const appLogs = await prisma.appLog.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const appLogWithIdOnly = await prisma.appLog.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends AppLogFindManyArgs>(args?: SelectSubset<T, AppLogFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a AppLog.
     * @param {AppLogCreateArgs} args - Arguments to create a AppLog.
     * @example
     * // Create one AppLog
     * const AppLog = await prisma.appLog.create({
     *   data: {
     *     // ... data to create a AppLog
     *   }
     * })
     * 
     */
    create<T extends AppLogCreateArgs>(args: SelectSubset<T, AppLogCreateArgs<ExtArgs>>): Prisma__AppLogClient<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many AppLogs.
     * @param {AppLogCreateManyArgs} args - Arguments to create many AppLogs.
     * @example
     * // Create many AppLogs
     * const appLog = await prisma.appLog.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends AppLogCreateManyArgs>(args?: SelectSubset<T, AppLogCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many AppLogs and returns the data saved in the database.
     * @param {AppLogCreateManyAndReturnArgs} args - Arguments to create many AppLogs.
     * @example
     * // Create many AppLogs
     * const appLog = await prisma.appLog.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many AppLogs and only return the `id`
     * const appLogWithIdOnly = await prisma.appLog.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends AppLogCreateManyAndReturnArgs>(args?: SelectSubset<T, AppLogCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a AppLog.
     * @param {AppLogDeleteArgs} args - Arguments to delete one AppLog.
     * @example
     * // Delete one AppLog
     * const AppLog = await prisma.appLog.delete({
     *   where: {
     *     // ... filter to delete one AppLog
     *   }
     * })
     * 
     */
    delete<T extends AppLogDeleteArgs>(args: SelectSubset<T, AppLogDeleteArgs<ExtArgs>>): Prisma__AppLogClient<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one AppLog.
     * @param {AppLogUpdateArgs} args - Arguments to update one AppLog.
     * @example
     * // Update one AppLog
     * const appLog = await prisma.appLog.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends AppLogUpdateArgs>(args: SelectSubset<T, AppLogUpdateArgs<ExtArgs>>): Prisma__AppLogClient<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more AppLogs.
     * @param {AppLogDeleteManyArgs} args - Arguments to filter AppLogs to delete.
     * @example
     * // Delete a few AppLogs
     * const { count } = await prisma.appLog.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends AppLogDeleteManyArgs>(args?: SelectSubset<T, AppLogDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AppLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AppLogUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many AppLogs
     * const appLog = await prisma.appLog.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends AppLogUpdateManyArgs>(args: SelectSubset<T, AppLogUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AppLogs and returns the data updated in the database.
     * @param {AppLogUpdateManyAndReturnArgs} args - Arguments to update many AppLogs.
     * @example
     * // Update many AppLogs
     * const appLog = await prisma.appLog.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more AppLogs and only return the `id`
     * const appLogWithIdOnly = await prisma.appLog.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends AppLogUpdateManyAndReturnArgs>(args: SelectSubset<T, AppLogUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one AppLog.
     * @param {AppLogUpsertArgs} args - Arguments to update or create a AppLog.
     * @example
     * // Update or create a AppLog
     * const appLog = await prisma.appLog.upsert({
     *   create: {
     *     // ... data to create a AppLog
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the AppLog we want to update
     *   }
     * })
     */
    upsert<T extends AppLogUpsertArgs>(args: SelectSubset<T, AppLogUpsertArgs<ExtArgs>>): Prisma__AppLogClient<$Result.GetResult<Prisma.$AppLogPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of AppLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AppLogCountArgs} args - Arguments to filter AppLogs to count.
     * @example
     * // Count the number of AppLogs
     * const count = await prisma.appLog.count({
     *   where: {
     *     // ... the filter for the AppLogs we want to count
     *   }
     * })
    **/
    count<T extends AppLogCountArgs>(
      args?: Subset<T, AppLogCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], AppLogCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a AppLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AppLogAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends AppLogAggregateArgs>(args: Subset<T, AppLogAggregateArgs>): Prisma.PrismaPromise<GetAppLogAggregateType<T>>

    /**
     * Group by AppLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AppLogGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends AppLogGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: AppLogGroupByArgs['orderBy'] }
        : { orderBy?: AppLogGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, AppLogGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAppLogGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the AppLog model
   */
  readonly fields: AppLogFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for AppLog.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__AppLogClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the AppLog model
   */
  interface AppLogFieldRefs {
    readonly id: FieldRef<"AppLog", 'String'>
    readonly level: FieldRef<"AppLog", 'String'>
    readonly event: FieldRef<"AppLog", 'String'>
    readonly scope: FieldRef<"AppLog", 'String'>
    readonly message: FieldRef<"AppLog", 'String'>
    readonly context: FieldRef<"AppLog", 'Json'>
    readonly userId: FieldRef<"AppLog", 'String'>
    readonly route: FieldRef<"AppLog", 'String'>
    readonly method: FieldRef<"AppLog", 'String'>
    readonly statusCode: FieldRef<"AppLog", 'Int'>
    readonly durationMs: FieldRef<"AppLog", 'Int'>
    readonly createdAt: FieldRef<"AppLog", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * AppLog findUnique
   */
  export type AppLogFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * Filter, which AppLog to fetch.
     */
    where: AppLogWhereUniqueInput
  }

  /**
   * AppLog findUniqueOrThrow
   */
  export type AppLogFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * Filter, which AppLog to fetch.
     */
    where: AppLogWhereUniqueInput
  }

  /**
   * AppLog findFirst
   */
  export type AppLogFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * Filter, which AppLog to fetch.
     */
    where?: AppLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AppLogs to fetch.
     */
    orderBy?: AppLogOrderByWithRelationInput | AppLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AppLogs.
     */
    cursor?: AppLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AppLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AppLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AppLogs.
     */
    distinct?: AppLogScalarFieldEnum | AppLogScalarFieldEnum[]
  }

  /**
   * AppLog findFirstOrThrow
   */
  export type AppLogFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * Filter, which AppLog to fetch.
     */
    where?: AppLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AppLogs to fetch.
     */
    orderBy?: AppLogOrderByWithRelationInput | AppLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AppLogs.
     */
    cursor?: AppLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AppLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AppLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AppLogs.
     */
    distinct?: AppLogScalarFieldEnum | AppLogScalarFieldEnum[]
  }

  /**
   * AppLog findMany
   */
  export type AppLogFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * Filter, which AppLogs to fetch.
     */
    where?: AppLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AppLogs to fetch.
     */
    orderBy?: AppLogOrderByWithRelationInput | AppLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing AppLogs.
     */
    cursor?: AppLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AppLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AppLogs.
     */
    skip?: number
    distinct?: AppLogScalarFieldEnum | AppLogScalarFieldEnum[]
  }

  /**
   * AppLog create
   */
  export type AppLogCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * The data needed to create a AppLog.
     */
    data: XOR<AppLogCreateInput, AppLogUncheckedCreateInput>
  }

  /**
   * AppLog createMany
   */
  export type AppLogCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many AppLogs.
     */
    data: AppLogCreateManyInput | AppLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * AppLog createManyAndReturn
   */
  export type AppLogCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * The data used to create many AppLogs.
     */
    data: AppLogCreateManyInput | AppLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * AppLog update
   */
  export type AppLogUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * The data needed to update a AppLog.
     */
    data: XOR<AppLogUpdateInput, AppLogUncheckedUpdateInput>
    /**
     * Choose, which AppLog to update.
     */
    where: AppLogWhereUniqueInput
  }

  /**
   * AppLog updateMany
   */
  export type AppLogUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update AppLogs.
     */
    data: XOR<AppLogUpdateManyMutationInput, AppLogUncheckedUpdateManyInput>
    /**
     * Filter which AppLogs to update
     */
    where?: AppLogWhereInput
    /**
     * Limit how many AppLogs to update.
     */
    limit?: number
  }

  /**
   * AppLog updateManyAndReturn
   */
  export type AppLogUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * The data used to update AppLogs.
     */
    data: XOR<AppLogUpdateManyMutationInput, AppLogUncheckedUpdateManyInput>
    /**
     * Filter which AppLogs to update
     */
    where?: AppLogWhereInput
    /**
     * Limit how many AppLogs to update.
     */
    limit?: number
  }

  /**
   * AppLog upsert
   */
  export type AppLogUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * The filter to search for the AppLog to update in case it exists.
     */
    where: AppLogWhereUniqueInput
    /**
     * In case the AppLog found by the `where` argument doesn't exist, create a new AppLog with this data.
     */
    create: XOR<AppLogCreateInput, AppLogUncheckedCreateInput>
    /**
     * In case the AppLog was found with the provided `where` argument, update it with this data.
     */
    update: XOR<AppLogUpdateInput, AppLogUncheckedUpdateInput>
  }

  /**
   * AppLog delete
   */
  export type AppLogDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
    /**
     * Filter which AppLog to delete.
     */
    where: AppLogWhereUniqueInput
  }

  /**
   * AppLog deleteMany
   */
  export type AppLogDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AppLogs to delete
     */
    where?: AppLogWhereInput
    /**
     * Limit how many AppLogs to delete.
     */
    limit?: number
  }

  /**
   * AppLog without action
   */
  export type AppLogDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AppLog
     */
    select?: AppLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AppLog
     */
    omit?: AppLogOmit<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const UserScalarFieldEnum: {
    id: 'id',
    clerkId: 'clerkId',
    email: 'email',
    name: 'name',
    role: 'role',
    age: 'age',
    weight: 'weight',
    goals: 'goals',
    sex: 'sex',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    activityLevel: 'activityLevel',
    height: 'height',
    diet_preference: 'diet_preference',
    targetCalories: 'targetCalories',
    targetProtein: 'targetProtein',
    targetCarbs: 'targetCarbs',
    targetFat: 'targetFat'
  };

  export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum]


  export const ExercisePlanScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    name: 'name',
    focus: 'focus',
    difficulty: 'difficulty',
    durationMinutes: 'durationMinutes',
    frequencyPerWeek: 'frequencyPerWeek',
    description: 'description',
    isActive: 'isActive',
    completed: 'completed',
    completedAt: 'completedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ExercisePlanScalarFieldEnum = (typeof ExercisePlanScalarFieldEnum)[keyof typeof ExercisePlanScalarFieldEnum]


  export const ExercisePlanItemScalarFieldEnum: {
    id: 'id',
    planId: 'planId',
    dayOfWeek: 'dayOfWeek',
    order: 'order',
    name: 'name',
    exerciseId: 'exerciseId',
    category: 'category',
    muscleGroup: 'muscleGroup',
    sets: 'sets',
    reps: 'reps',
    durationMinutes: 'durationMinutes',
    calories: 'calories',
    notes: 'notes',
    completed: 'completed',
    completedAt: 'completedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ExercisePlanItemScalarFieldEnum = (typeof ExercisePlanItemScalarFieldEnum)[keyof typeof ExercisePlanItemScalarFieldEnum]


  export const ExerciseCompletionScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    planItemId: 'planItemId',
    date: 'date',
    completedAt: 'completedAt'
  };

  export type ExerciseCompletionScalarFieldEnum = (typeof ExerciseCompletionScalarFieldEnum)[keyof typeof ExerciseCompletionScalarFieldEnum]


  export const ExerciseActivityScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    date: 'date',
    title: 'title',
    durationMinutes: 'durationMinutes',
    intensity: 'intensity',
    replacesPlan: 'replacesPlan',
    visualDataUrl: 'visualDataUrl',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ExerciseActivityScalarFieldEnum = (typeof ExerciseActivityScalarFieldEnum)[keyof typeof ExerciseActivityScalarFieldEnum]


  export const MealEntryScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    date: 'date',
    timestamp: 'timestamp',
    slot: 'slot',
    title: 'title',
    ingredients: 'ingredients',
    macros: 'macros',
    assumptions: 'assumptions',
    visualUrl: 'visualUrl',
    visualMode: 'visualMode',
    chatNote: 'chatNote',
    transcript: 'transcript',
    reviewedAt: 'reviewedAt',
    completed: 'completed',
    sourceEntryId: 'sourceEntryId',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type MealEntryScalarFieldEnum = (typeof MealEntryScalarFieldEnum)[keyof typeof MealEntryScalarFieldEnum]


  export const UserPreferenceScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    weekStartDay: 'weekStartDay',
    dayCount: 'dayCount',
    theme: 'theme',
    timezone: 'timezone',
    emailRecap: 'emailRecap',
    emailReminders: 'emailReminders',
    mealSlots: 'mealSlots',
    textSize: 'textSize',
    highContrast: 'highContrast',
    reduceMotion: 'reduceMotion',
    underlineLinks: 'underlineLinks',
    strongFocus: 'strongFocus',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type UserPreferenceScalarFieldEnum = (typeof UserPreferenceScalarFieldEnum)[keyof typeof UserPreferenceScalarFieldEnum]


  export const ProgressScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    date: 'date',
    weight: 'weight',
    notes: 'notes',
    createdAt: 'createdAt',
    caloriesConsumed: 'caloriesConsumed'
  };

  export type ProgressScalarFieldEnum = (typeof ProgressScalarFieldEnum)[keyof typeof ProgressScalarFieldEnum]


  export const NotificationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    type: 'type',
    title: 'title',
    body: 'body',
    href: 'href',
    readAt: 'readAt',
    dedupeKey: 'dedupeKey',
    createdAt: 'createdAt'
  };

  export type NotificationScalarFieldEnum = (typeof NotificationScalarFieldEnum)[keyof typeof NotificationScalarFieldEnum]


  export const EmailLogScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    type: 'type',
    dedupeKey: 'dedupeKey',
    providerId: 'providerId',
    sentAt: 'sentAt'
  };

  export type EmailLogScalarFieldEnum = (typeof EmailLogScalarFieldEnum)[keyof typeof EmailLogScalarFieldEnum]


  export const AppLogScalarFieldEnum: {
    id: 'id',
    level: 'level',
    event: 'event',
    scope: 'scope',
    message: 'message',
    context: 'context',
    userId: 'userId',
    route: 'route',
    method: 'method',
    statusCode: 'statusCode',
    durationMs: 'durationMs',
    createdAt: 'createdAt'
  };

  export type AppLogScalarFieldEnum = (typeof AppLogScalarFieldEnum)[keyof typeof AppLogScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const JsonNullValueInput: {
    JsonNull: typeof JsonNull
  };

  export type JsonNullValueInput = (typeof JsonNullValueInput)[keyof typeof JsonNullValueInput]


  export const NullableJsonNullValueInput: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull
  };

  export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  export const JsonNullValueFilter: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull,
    AnyNull: typeof AnyNull
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter]


  /**
   * Field references
   */


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


  /**
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>
    


  /**
   * Reference to a field of type 'QueryMode'
   */
  export type EnumQueryModeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'QueryMode'>
    
  /**
   * Deep Input Types
   */


  export type UserWhereInput = {
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    id?: StringFilter<"User"> | string
    clerkId?: StringFilter<"User"> | string
    email?: StringFilter<"User"> | string
    name?: StringNullableFilter<"User"> | string | null
    role?: StringFilter<"User"> | string
    age?: IntNullableFilter<"User"> | number | null
    weight?: FloatNullableFilter<"User"> | number | null
    goals?: StringNullableFilter<"User"> | string | null
    sex?: StringNullableFilter<"User"> | string | null
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    activityLevel?: StringNullableFilter<"User"> | string | null
    height?: FloatNullableFilter<"User"> | number | null
    diet_preference?: StringNullableFilter<"User"> | string | null
    targetCalories?: IntNullableFilter<"User"> | number | null
    targetProtein?: IntNullableFilter<"User"> | number | null
    targetCarbs?: IntNullableFilter<"User"> | number | null
    targetFat?: IntNullableFilter<"User"> | number | null
    progress?: ProgressListRelationFilter
    mealEntries?: MealEntryListRelationFilter
    exercisePlans?: ExercisePlanListRelationFilter
    exerciseCompletions?: ExerciseCompletionListRelationFilter
    exerciseActivities?: ExerciseActivityListRelationFilter
    notifications?: NotificationListRelationFilter
    emailLogs?: EmailLogListRelationFilter
    preferences?: XOR<UserPreferenceNullableScalarRelationFilter, UserPreferenceWhereInput> | null
  }

  export type UserOrderByWithRelationInput = {
    id?: SortOrder
    clerkId?: SortOrder
    email?: SortOrder
    name?: SortOrderInput | SortOrder
    role?: SortOrder
    age?: SortOrderInput | SortOrder
    weight?: SortOrderInput | SortOrder
    goals?: SortOrderInput | SortOrder
    sex?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    activityLevel?: SortOrderInput | SortOrder
    height?: SortOrderInput | SortOrder
    diet_preference?: SortOrderInput | SortOrder
    targetCalories?: SortOrderInput | SortOrder
    targetProtein?: SortOrderInput | SortOrder
    targetCarbs?: SortOrderInput | SortOrder
    targetFat?: SortOrderInput | SortOrder
    progress?: ProgressOrderByRelationAggregateInput
    mealEntries?: MealEntryOrderByRelationAggregateInput
    exercisePlans?: ExercisePlanOrderByRelationAggregateInput
    exerciseCompletions?: ExerciseCompletionOrderByRelationAggregateInput
    exerciseActivities?: ExerciseActivityOrderByRelationAggregateInput
    notifications?: NotificationOrderByRelationAggregateInput
    emailLogs?: EmailLogOrderByRelationAggregateInput
    preferences?: UserPreferenceOrderByWithRelationInput
  }

  export type UserWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    clerkId?: string
    email?: string
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    name?: StringNullableFilter<"User"> | string | null
    role?: StringFilter<"User"> | string
    age?: IntNullableFilter<"User"> | number | null
    weight?: FloatNullableFilter<"User"> | number | null
    goals?: StringNullableFilter<"User"> | string | null
    sex?: StringNullableFilter<"User"> | string | null
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    activityLevel?: StringNullableFilter<"User"> | string | null
    height?: FloatNullableFilter<"User"> | number | null
    diet_preference?: StringNullableFilter<"User"> | string | null
    targetCalories?: IntNullableFilter<"User"> | number | null
    targetProtein?: IntNullableFilter<"User"> | number | null
    targetCarbs?: IntNullableFilter<"User"> | number | null
    targetFat?: IntNullableFilter<"User"> | number | null
    progress?: ProgressListRelationFilter
    mealEntries?: MealEntryListRelationFilter
    exercisePlans?: ExercisePlanListRelationFilter
    exerciseCompletions?: ExerciseCompletionListRelationFilter
    exerciseActivities?: ExerciseActivityListRelationFilter
    notifications?: NotificationListRelationFilter
    emailLogs?: EmailLogListRelationFilter
    preferences?: XOR<UserPreferenceNullableScalarRelationFilter, UserPreferenceWhereInput> | null
  }, "id" | "clerkId" | "email">

  export type UserOrderByWithAggregationInput = {
    id?: SortOrder
    clerkId?: SortOrder
    email?: SortOrder
    name?: SortOrderInput | SortOrder
    role?: SortOrder
    age?: SortOrderInput | SortOrder
    weight?: SortOrderInput | SortOrder
    goals?: SortOrderInput | SortOrder
    sex?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    activityLevel?: SortOrderInput | SortOrder
    height?: SortOrderInput | SortOrder
    diet_preference?: SortOrderInput | SortOrder
    targetCalories?: SortOrderInput | SortOrder
    targetProtein?: SortOrderInput | SortOrder
    targetCarbs?: SortOrderInput | SortOrder
    targetFat?: SortOrderInput | SortOrder
    _count?: UserCountOrderByAggregateInput
    _avg?: UserAvgOrderByAggregateInput
    _max?: UserMaxOrderByAggregateInput
    _min?: UserMinOrderByAggregateInput
    _sum?: UserSumOrderByAggregateInput
  }

  export type UserScalarWhereWithAggregatesInput = {
    AND?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    OR?: UserScalarWhereWithAggregatesInput[]
    NOT?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"User"> | string
    clerkId?: StringWithAggregatesFilter<"User"> | string
    email?: StringWithAggregatesFilter<"User"> | string
    name?: StringNullableWithAggregatesFilter<"User"> | string | null
    role?: StringWithAggregatesFilter<"User"> | string
    age?: IntNullableWithAggregatesFilter<"User"> | number | null
    weight?: FloatNullableWithAggregatesFilter<"User"> | number | null
    goals?: StringNullableWithAggregatesFilter<"User"> | string | null
    sex?: StringNullableWithAggregatesFilter<"User"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
    activityLevel?: StringNullableWithAggregatesFilter<"User"> | string | null
    height?: FloatNullableWithAggregatesFilter<"User"> | number | null
    diet_preference?: StringNullableWithAggregatesFilter<"User"> | string | null
    targetCalories?: IntNullableWithAggregatesFilter<"User"> | number | null
    targetProtein?: IntNullableWithAggregatesFilter<"User"> | number | null
    targetCarbs?: IntNullableWithAggregatesFilter<"User"> | number | null
    targetFat?: IntNullableWithAggregatesFilter<"User"> | number | null
  }

  export type ExercisePlanWhereInput = {
    AND?: ExercisePlanWhereInput | ExercisePlanWhereInput[]
    OR?: ExercisePlanWhereInput[]
    NOT?: ExercisePlanWhereInput | ExercisePlanWhereInput[]
    id?: StringFilter<"ExercisePlan"> | string
    userId?: StringFilter<"ExercisePlan"> | string
    name?: StringFilter<"ExercisePlan"> | string
    focus?: StringFilter<"ExercisePlan"> | string
    difficulty?: StringFilter<"ExercisePlan"> | string
    durationMinutes?: IntFilter<"ExercisePlan"> | number
    frequencyPerWeek?: IntFilter<"ExercisePlan"> | number
    description?: StringNullableFilter<"ExercisePlan"> | string | null
    isActive?: BoolFilter<"ExercisePlan"> | boolean
    completed?: BoolFilter<"ExercisePlan"> | boolean
    completedAt?: DateTimeNullableFilter<"ExercisePlan"> | Date | string | null
    createdAt?: DateTimeFilter<"ExercisePlan"> | Date | string
    updatedAt?: DateTimeFilter<"ExercisePlan"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    items?: ExercisePlanItemListRelationFilter
  }

  export type ExercisePlanOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    focus?: SortOrder
    difficulty?: SortOrder
    durationMinutes?: SortOrder
    frequencyPerWeek?: SortOrder
    description?: SortOrderInput | SortOrder
    isActive?: SortOrder
    completed?: SortOrder
    completedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
    items?: ExercisePlanItemOrderByRelationAggregateInput
  }

  export type ExercisePlanWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ExercisePlanWhereInput | ExercisePlanWhereInput[]
    OR?: ExercisePlanWhereInput[]
    NOT?: ExercisePlanWhereInput | ExercisePlanWhereInput[]
    userId?: StringFilter<"ExercisePlan"> | string
    name?: StringFilter<"ExercisePlan"> | string
    focus?: StringFilter<"ExercisePlan"> | string
    difficulty?: StringFilter<"ExercisePlan"> | string
    durationMinutes?: IntFilter<"ExercisePlan"> | number
    frequencyPerWeek?: IntFilter<"ExercisePlan"> | number
    description?: StringNullableFilter<"ExercisePlan"> | string | null
    isActive?: BoolFilter<"ExercisePlan"> | boolean
    completed?: BoolFilter<"ExercisePlan"> | boolean
    completedAt?: DateTimeNullableFilter<"ExercisePlan"> | Date | string | null
    createdAt?: DateTimeFilter<"ExercisePlan"> | Date | string
    updatedAt?: DateTimeFilter<"ExercisePlan"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    items?: ExercisePlanItemListRelationFilter
  }, "id">

  export type ExercisePlanOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    focus?: SortOrder
    difficulty?: SortOrder
    durationMinutes?: SortOrder
    frequencyPerWeek?: SortOrder
    description?: SortOrderInput | SortOrder
    isActive?: SortOrder
    completed?: SortOrder
    completedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ExercisePlanCountOrderByAggregateInput
    _avg?: ExercisePlanAvgOrderByAggregateInput
    _max?: ExercisePlanMaxOrderByAggregateInput
    _min?: ExercisePlanMinOrderByAggregateInput
    _sum?: ExercisePlanSumOrderByAggregateInput
  }

  export type ExercisePlanScalarWhereWithAggregatesInput = {
    AND?: ExercisePlanScalarWhereWithAggregatesInput | ExercisePlanScalarWhereWithAggregatesInput[]
    OR?: ExercisePlanScalarWhereWithAggregatesInput[]
    NOT?: ExercisePlanScalarWhereWithAggregatesInput | ExercisePlanScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ExercisePlan"> | string
    userId?: StringWithAggregatesFilter<"ExercisePlan"> | string
    name?: StringWithAggregatesFilter<"ExercisePlan"> | string
    focus?: StringWithAggregatesFilter<"ExercisePlan"> | string
    difficulty?: StringWithAggregatesFilter<"ExercisePlan"> | string
    durationMinutes?: IntWithAggregatesFilter<"ExercisePlan"> | number
    frequencyPerWeek?: IntWithAggregatesFilter<"ExercisePlan"> | number
    description?: StringNullableWithAggregatesFilter<"ExercisePlan"> | string | null
    isActive?: BoolWithAggregatesFilter<"ExercisePlan"> | boolean
    completed?: BoolWithAggregatesFilter<"ExercisePlan"> | boolean
    completedAt?: DateTimeNullableWithAggregatesFilter<"ExercisePlan"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"ExercisePlan"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"ExercisePlan"> | Date | string
  }

  export type ExercisePlanItemWhereInput = {
    AND?: ExercisePlanItemWhereInput | ExercisePlanItemWhereInput[]
    OR?: ExercisePlanItemWhereInput[]
    NOT?: ExercisePlanItemWhereInput | ExercisePlanItemWhereInput[]
    id?: StringFilter<"ExercisePlanItem"> | string
    planId?: StringFilter<"ExercisePlanItem"> | string
    dayOfWeek?: IntFilter<"ExercisePlanItem"> | number
    order?: IntFilter<"ExercisePlanItem"> | number
    name?: StringFilter<"ExercisePlanItem"> | string
    exerciseId?: StringNullableFilter<"ExercisePlanItem"> | string | null
    category?: StringFilter<"ExercisePlanItem"> | string
    muscleGroup?: StringNullableFilter<"ExercisePlanItem"> | string | null
    sets?: IntNullableFilter<"ExercisePlanItem"> | number | null
    reps?: IntNullableFilter<"ExercisePlanItem"> | number | null
    durationMinutes?: IntNullableFilter<"ExercisePlanItem"> | number | null
    calories?: IntNullableFilter<"ExercisePlanItem"> | number | null
    notes?: StringNullableFilter<"ExercisePlanItem"> | string | null
    completed?: BoolFilter<"ExercisePlanItem"> | boolean
    completedAt?: DateTimeNullableFilter<"ExercisePlanItem"> | Date | string | null
    createdAt?: DateTimeFilter<"ExercisePlanItem"> | Date | string
    updatedAt?: DateTimeFilter<"ExercisePlanItem"> | Date | string
    plan?: XOR<ExercisePlanScalarRelationFilter, ExercisePlanWhereInput>
    completions?: ExerciseCompletionListRelationFilter
  }

  export type ExercisePlanItemOrderByWithRelationInput = {
    id?: SortOrder
    planId?: SortOrder
    dayOfWeek?: SortOrder
    order?: SortOrder
    name?: SortOrder
    exerciseId?: SortOrderInput | SortOrder
    category?: SortOrder
    muscleGroup?: SortOrderInput | SortOrder
    sets?: SortOrderInput | SortOrder
    reps?: SortOrderInput | SortOrder
    durationMinutes?: SortOrderInput | SortOrder
    calories?: SortOrderInput | SortOrder
    notes?: SortOrderInput | SortOrder
    completed?: SortOrder
    completedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    plan?: ExercisePlanOrderByWithRelationInput
    completions?: ExerciseCompletionOrderByRelationAggregateInput
  }

  export type ExercisePlanItemWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ExercisePlanItemWhereInput | ExercisePlanItemWhereInput[]
    OR?: ExercisePlanItemWhereInput[]
    NOT?: ExercisePlanItemWhereInput | ExercisePlanItemWhereInput[]
    planId?: StringFilter<"ExercisePlanItem"> | string
    dayOfWeek?: IntFilter<"ExercisePlanItem"> | number
    order?: IntFilter<"ExercisePlanItem"> | number
    name?: StringFilter<"ExercisePlanItem"> | string
    exerciseId?: StringNullableFilter<"ExercisePlanItem"> | string | null
    category?: StringFilter<"ExercisePlanItem"> | string
    muscleGroup?: StringNullableFilter<"ExercisePlanItem"> | string | null
    sets?: IntNullableFilter<"ExercisePlanItem"> | number | null
    reps?: IntNullableFilter<"ExercisePlanItem"> | number | null
    durationMinutes?: IntNullableFilter<"ExercisePlanItem"> | number | null
    calories?: IntNullableFilter<"ExercisePlanItem"> | number | null
    notes?: StringNullableFilter<"ExercisePlanItem"> | string | null
    completed?: BoolFilter<"ExercisePlanItem"> | boolean
    completedAt?: DateTimeNullableFilter<"ExercisePlanItem"> | Date | string | null
    createdAt?: DateTimeFilter<"ExercisePlanItem"> | Date | string
    updatedAt?: DateTimeFilter<"ExercisePlanItem"> | Date | string
    plan?: XOR<ExercisePlanScalarRelationFilter, ExercisePlanWhereInput>
    completions?: ExerciseCompletionListRelationFilter
  }, "id">

  export type ExercisePlanItemOrderByWithAggregationInput = {
    id?: SortOrder
    planId?: SortOrder
    dayOfWeek?: SortOrder
    order?: SortOrder
    name?: SortOrder
    exerciseId?: SortOrderInput | SortOrder
    category?: SortOrder
    muscleGroup?: SortOrderInput | SortOrder
    sets?: SortOrderInput | SortOrder
    reps?: SortOrderInput | SortOrder
    durationMinutes?: SortOrderInput | SortOrder
    calories?: SortOrderInput | SortOrder
    notes?: SortOrderInput | SortOrder
    completed?: SortOrder
    completedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ExercisePlanItemCountOrderByAggregateInput
    _avg?: ExercisePlanItemAvgOrderByAggregateInput
    _max?: ExercisePlanItemMaxOrderByAggregateInput
    _min?: ExercisePlanItemMinOrderByAggregateInput
    _sum?: ExercisePlanItemSumOrderByAggregateInput
  }

  export type ExercisePlanItemScalarWhereWithAggregatesInput = {
    AND?: ExercisePlanItemScalarWhereWithAggregatesInput | ExercisePlanItemScalarWhereWithAggregatesInput[]
    OR?: ExercisePlanItemScalarWhereWithAggregatesInput[]
    NOT?: ExercisePlanItemScalarWhereWithAggregatesInput | ExercisePlanItemScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ExercisePlanItem"> | string
    planId?: StringWithAggregatesFilter<"ExercisePlanItem"> | string
    dayOfWeek?: IntWithAggregatesFilter<"ExercisePlanItem"> | number
    order?: IntWithAggregatesFilter<"ExercisePlanItem"> | number
    name?: StringWithAggregatesFilter<"ExercisePlanItem"> | string
    exerciseId?: StringNullableWithAggregatesFilter<"ExercisePlanItem"> | string | null
    category?: StringWithAggregatesFilter<"ExercisePlanItem"> | string
    muscleGroup?: StringNullableWithAggregatesFilter<"ExercisePlanItem"> | string | null
    sets?: IntNullableWithAggregatesFilter<"ExercisePlanItem"> | number | null
    reps?: IntNullableWithAggregatesFilter<"ExercisePlanItem"> | number | null
    durationMinutes?: IntNullableWithAggregatesFilter<"ExercisePlanItem"> | number | null
    calories?: IntNullableWithAggregatesFilter<"ExercisePlanItem"> | number | null
    notes?: StringNullableWithAggregatesFilter<"ExercisePlanItem"> | string | null
    completed?: BoolWithAggregatesFilter<"ExercisePlanItem"> | boolean
    completedAt?: DateTimeNullableWithAggregatesFilter<"ExercisePlanItem"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"ExercisePlanItem"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"ExercisePlanItem"> | Date | string
  }

  export type ExerciseCompletionWhereInput = {
    AND?: ExerciseCompletionWhereInput | ExerciseCompletionWhereInput[]
    OR?: ExerciseCompletionWhereInput[]
    NOT?: ExerciseCompletionWhereInput | ExerciseCompletionWhereInput[]
    id?: StringFilter<"ExerciseCompletion"> | string
    userId?: StringFilter<"ExerciseCompletion"> | string
    planItemId?: StringFilter<"ExerciseCompletion"> | string
    date?: StringFilter<"ExerciseCompletion"> | string
    completedAt?: DateTimeFilter<"ExerciseCompletion"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    planItem?: XOR<ExercisePlanItemScalarRelationFilter, ExercisePlanItemWhereInput>
  }

  export type ExerciseCompletionOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    planItemId?: SortOrder
    date?: SortOrder
    completedAt?: SortOrder
    user?: UserOrderByWithRelationInput
    planItem?: ExercisePlanItemOrderByWithRelationInput
  }

  export type ExerciseCompletionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    planItemId_date?: ExerciseCompletionPlanItemIdDateCompoundUniqueInput
    AND?: ExerciseCompletionWhereInput | ExerciseCompletionWhereInput[]
    OR?: ExerciseCompletionWhereInput[]
    NOT?: ExerciseCompletionWhereInput | ExerciseCompletionWhereInput[]
    userId?: StringFilter<"ExerciseCompletion"> | string
    planItemId?: StringFilter<"ExerciseCompletion"> | string
    date?: StringFilter<"ExerciseCompletion"> | string
    completedAt?: DateTimeFilter<"ExerciseCompletion"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    planItem?: XOR<ExercisePlanItemScalarRelationFilter, ExercisePlanItemWhereInput>
  }, "id" | "planItemId_date">

  export type ExerciseCompletionOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    planItemId?: SortOrder
    date?: SortOrder
    completedAt?: SortOrder
    _count?: ExerciseCompletionCountOrderByAggregateInput
    _max?: ExerciseCompletionMaxOrderByAggregateInput
    _min?: ExerciseCompletionMinOrderByAggregateInput
  }

  export type ExerciseCompletionScalarWhereWithAggregatesInput = {
    AND?: ExerciseCompletionScalarWhereWithAggregatesInput | ExerciseCompletionScalarWhereWithAggregatesInput[]
    OR?: ExerciseCompletionScalarWhereWithAggregatesInput[]
    NOT?: ExerciseCompletionScalarWhereWithAggregatesInput | ExerciseCompletionScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ExerciseCompletion"> | string
    userId?: StringWithAggregatesFilter<"ExerciseCompletion"> | string
    planItemId?: StringWithAggregatesFilter<"ExerciseCompletion"> | string
    date?: StringWithAggregatesFilter<"ExerciseCompletion"> | string
    completedAt?: DateTimeWithAggregatesFilter<"ExerciseCompletion"> | Date | string
  }

  export type ExerciseActivityWhereInput = {
    AND?: ExerciseActivityWhereInput | ExerciseActivityWhereInput[]
    OR?: ExerciseActivityWhereInput[]
    NOT?: ExerciseActivityWhereInput | ExerciseActivityWhereInput[]
    id?: StringFilter<"ExerciseActivity"> | string
    userId?: StringFilter<"ExerciseActivity"> | string
    date?: StringFilter<"ExerciseActivity"> | string
    title?: StringFilter<"ExerciseActivity"> | string
    durationMinutes?: IntFilter<"ExerciseActivity"> | number
    intensity?: StringNullableFilter<"ExerciseActivity"> | string | null
    replacesPlan?: BoolFilter<"ExerciseActivity"> | boolean
    visualDataUrl?: StringNullableFilter<"ExerciseActivity"> | string | null
    createdAt?: DateTimeFilter<"ExerciseActivity"> | Date | string
    updatedAt?: DateTimeFilter<"ExerciseActivity"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type ExerciseActivityOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    title?: SortOrder
    durationMinutes?: SortOrder
    intensity?: SortOrderInput | SortOrder
    replacesPlan?: SortOrder
    visualDataUrl?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type ExerciseActivityWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ExerciseActivityWhereInput | ExerciseActivityWhereInput[]
    OR?: ExerciseActivityWhereInput[]
    NOT?: ExerciseActivityWhereInput | ExerciseActivityWhereInput[]
    userId?: StringFilter<"ExerciseActivity"> | string
    date?: StringFilter<"ExerciseActivity"> | string
    title?: StringFilter<"ExerciseActivity"> | string
    durationMinutes?: IntFilter<"ExerciseActivity"> | number
    intensity?: StringNullableFilter<"ExerciseActivity"> | string | null
    replacesPlan?: BoolFilter<"ExerciseActivity"> | boolean
    visualDataUrl?: StringNullableFilter<"ExerciseActivity"> | string | null
    createdAt?: DateTimeFilter<"ExerciseActivity"> | Date | string
    updatedAt?: DateTimeFilter<"ExerciseActivity"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id">

  export type ExerciseActivityOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    title?: SortOrder
    durationMinutes?: SortOrder
    intensity?: SortOrderInput | SortOrder
    replacesPlan?: SortOrder
    visualDataUrl?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ExerciseActivityCountOrderByAggregateInput
    _avg?: ExerciseActivityAvgOrderByAggregateInput
    _max?: ExerciseActivityMaxOrderByAggregateInput
    _min?: ExerciseActivityMinOrderByAggregateInput
    _sum?: ExerciseActivitySumOrderByAggregateInput
  }

  export type ExerciseActivityScalarWhereWithAggregatesInput = {
    AND?: ExerciseActivityScalarWhereWithAggregatesInput | ExerciseActivityScalarWhereWithAggregatesInput[]
    OR?: ExerciseActivityScalarWhereWithAggregatesInput[]
    NOT?: ExerciseActivityScalarWhereWithAggregatesInput | ExerciseActivityScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ExerciseActivity"> | string
    userId?: StringWithAggregatesFilter<"ExerciseActivity"> | string
    date?: StringWithAggregatesFilter<"ExerciseActivity"> | string
    title?: StringWithAggregatesFilter<"ExerciseActivity"> | string
    durationMinutes?: IntWithAggregatesFilter<"ExerciseActivity"> | number
    intensity?: StringNullableWithAggregatesFilter<"ExerciseActivity"> | string | null
    replacesPlan?: BoolWithAggregatesFilter<"ExerciseActivity"> | boolean
    visualDataUrl?: StringNullableWithAggregatesFilter<"ExerciseActivity"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"ExerciseActivity"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"ExerciseActivity"> | Date | string
  }

  export type MealEntryWhereInput = {
    AND?: MealEntryWhereInput | MealEntryWhereInput[]
    OR?: MealEntryWhereInput[]
    NOT?: MealEntryWhereInput | MealEntryWhereInput[]
    id?: StringFilter<"MealEntry"> | string
    userId?: StringFilter<"MealEntry"> | string
    date?: StringFilter<"MealEntry"> | string
    timestamp?: DateTimeFilter<"MealEntry"> | Date | string
    slot?: StringFilter<"MealEntry"> | string
    title?: StringFilter<"MealEntry"> | string
    ingredients?: JsonFilter<"MealEntry">
    macros?: JsonFilter<"MealEntry">
    assumptions?: JsonNullableFilter<"MealEntry">
    visualUrl?: StringNullableFilter<"MealEntry"> | string | null
    visualMode?: StringFilter<"MealEntry"> | string
    chatNote?: StringNullableFilter<"MealEntry"> | string | null
    transcript?: JsonNullableFilter<"MealEntry">
    reviewedAt?: DateTimeNullableFilter<"MealEntry"> | Date | string | null
    completed?: BoolFilter<"MealEntry"> | boolean
    sourceEntryId?: StringNullableFilter<"MealEntry"> | string | null
    createdAt?: DateTimeFilter<"MealEntry"> | Date | string
    updatedAt?: DateTimeFilter<"MealEntry"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type MealEntryOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    timestamp?: SortOrder
    slot?: SortOrder
    title?: SortOrder
    ingredients?: SortOrder
    macros?: SortOrder
    assumptions?: SortOrderInput | SortOrder
    visualUrl?: SortOrderInput | SortOrder
    visualMode?: SortOrder
    chatNote?: SortOrderInput | SortOrder
    transcript?: SortOrderInput | SortOrder
    reviewedAt?: SortOrderInput | SortOrder
    completed?: SortOrder
    sourceEntryId?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type MealEntryWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: MealEntryWhereInput | MealEntryWhereInput[]
    OR?: MealEntryWhereInput[]
    NOT?: MealEntryWhereInput | MealEntryWhereInput[]
    userId?: StringFilter<"MealEntry"> | string
    date?: StringFilter<"MealEntry"> | string
    timestamp?: DateTimeFilter<"MealEntry"> | Date | string
    slot?: StringFilter<"MealEntry"> | string
    title?: StringFilter<"MealEntry"> | string
    ingredients?: JsonFilter<"MealEntry">
    macros?: JsonFilter<"MealEntry">
    assumptions?: JsonNullableFilter<"MealEntry">
    visualUrl?: StringNullableFilter<"MealEntry"> | string | null
    visualMode?: StringFilter<"MealEntry"> | string
    chatNote?: StringNullableFilter<"MealEntry"> | string | null
    transcript?: JsonNullableFilter<"MealEntry">
    reviewedAt?: DateTimeNullableFilter<"MealEntry"> | Date | string | null
    completed?: BoolFilter<"MealEntry"> | boolean
    sourceEntryId?: StringNullableFilter<"MealEntry"> | string | null
    createdAt?: DateTimeFilter<"MealEntry"> | Date | string
    updatedAt?: DateTimeFilter<"MealEntry"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id">

  export type MealEntryOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    timestamp?: SortOrder
    slot?: SortOrder
    title?: SortOrder
    ingredients?: SortOrder
    macros?: SortOrder
    assumptions?: SortOrderInput | SortOrder
    visualUrl?: SortOrderInput | SortOrder
    visualMode?: SortOrder
    chatNote?: SortOrderInput | SortOrder
    transcript?: SortOrderInput | SortOrder
    reviewedAt?: SortOrderInput | SortOrder
    completed?: SortOrder
    sourceEntryId?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: MealEntryCountOrderByAggregateInput
    _max?: MealEntryMaxOrderByAggregateInput
    _min?: MealEntryMinOrderByAggregateInput
  }

  export type MealEntryScalarWhereWithAggregatesInput = {
    AND?: MealEntryScalarWhereWithAggregatesInput | MealEntryScalarWhereWithAggregatesInput[]
    OR?: MealEntryScalarWhereWithAggregatesInput[]
    NOT?: MealEntryScalarWhereWithAggregatesInput | MealEntryScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"MealEntry"> | string
    userId?: StringWithAggregatesFilter<"MealEntry"> | string
    date?: StringWithAggregatesFilter<"MealEntry"> | string
    timestamp?: DateTimeWithAggregatesFilter<"MealEntry"> | Date | string
    slot?: StringWithAggregatesFilter<"MealEntry"> | string
    title?: StringWithAggregatesFilter<"MealEntry"> | string
    ingredients?: JsonWithAggregatesFilter<"MealEntry">
    macros?: JsonWithAggregatesFilter<"MealEntry">
    assumptions?: JsonNullableWithAggregatesFilter<"MealEntry">
    visualUrl?: StringNullableWithAggregatesFilter<"MealEntry"> | string | null
    visualMode?: StringWithAggregatesFilter<"MealEntry"> | string
    chatNote?: StringNullableWithAggregatesFilter<"MealEntry"> | string | null
    transcript?: JsonNullableWithAggregatesFilter<"MealEntry">
    reviewedAt?: DateTimeNullableWithAggregatesFilter<"MealEntry"> | Date | string | null
    completed?: BoolWithAggregatesFilter<"MealEntry"> | boolean
    sourceEntryId?: StringNullableWithAggregatesFilter<"MealEntry"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"MealEntry"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"MealEntry"> | Date | string
  }

  export type UserPreferenceWhereInput = {
    AND?: UserPreferenceWhereInput | UserPreferenceWhereInput[]
    OR?: UserPreferenceWhereInput[]
    NOT?: UserPreferenceWhereInput | UserPreferenceWhereInput[]
    id?: StringFilter<"UserPreference"> | string
    userId?: StringFilter<"UserPreference"> | string
    weekStartDay?: IntFilter<"UserPreference"> | number
    dayCount?: IntFilter<"UserPreference"> | number
    theme?: StringFilter<"UserPreference"> | string
    timezone?: StringFilter<"UserPreference"> | string
    emailRecap?: BoolFilter<"UserPreference"> | boolean
    emailReminders?: BoolFilter<"UserPreference"> | boolean
    mealSlots?: StringFilter<"UserPreference"> | string
    textSize?: StringFilter<"UserPreference"> | string
    highContrast?: BoolFilter<"UserPreference"> | boolean
    reduceMotion?: BoolFilter<"UserPreference"> | boolean
    underlineLinks?: BoolFilter<"UserPreference"> | boolean
    strongFocus?: BoolFilter<"UserPreference"> | boolean
    createdAt?: DateTimeFilter<"UserPreference"> | Date | string
    updatedAt?: DateTimeFilter<"UserPreference"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type UserPreferenceOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    weekStartDay?: SortOrder
    dayCount?: SortOrder
    theme?: SortOrder
    timezone?: SortOrder
    emailRecap?: SortOrder
    emailReminders?: SortOrder
    mealSlots?: SortOrder
    textSize?: SortOrder
    highContrast?: SortOrder
    reduceMotion?: SortOrder
    underlineLinks?: SortOrder
    strongFocus?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type UserPreferenceWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId?: string
    AND?: UserPreferenceWhereInput | UserPreferenceWhereInput[]
    OR?: UserPreferenceWhereInput[]
    NOT?: UserPreferenceWhereInput | UserPreferenceWhereInput[]
    weekStartDay?: IntFilter<"UserPreference"> | number
    dayCount?: IntFilter<"UserPreference"> | number
    theme?: StringFilter<"UserPreference"> | string
    timezone?: StringFilter<"UserPreference"> | string
    emailRecap?: BoolFilter<"UserPreference"> | boolean
    emailReminders?: BoolFilter<"UserPreference"> | boolean
    mealSlots?: StringFilter<"UserPreference"> | string
    textSize?: StringFilter<"UserPreference"> | string
    highContrast?: BoolFilter<"UserPreference"> | boolean
    reduceMotion?: BoolFilter<"UserPreference"> | boolean
    underlineLinks?: BoolFilter<"UserPreference"> | boolean
    strongFocus?: BoolFilter<"UserPreference"> | boolean
    createdAt?: DateTimeFilter<"UserPreference"> | Date | string
    updatedAt?: DateTimeFilter<"UserPreference"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id" | "userId">

  export type UserPreferenceOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    weekStartDay?: SortOrder
    dayCount?: SortOrder
    theme?: SortOrder
    timezone?: SortOrder
    emailRecap?: SortOrder
    emailReminders?: SortOrder
    mealSlots?: SortOrder
    textSize?: SortOrder
    highContrast?: SortOrder
    reduceMotion?: SortOrder
    underlineLinks?: SortOrder
    strongFocus?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: UserPreferenceCountOrderByAggregateInput
    _avg?: UserPreferenceAvgOrderByAggregateInput
    _max?: UserPreferenceMaxOrderByAggregateInput
    _min?: UserPreferenceMinOrderByAggregateInput
    _sum?: UserPreferenceSumOrderByAggregateInput
  }

  export type UserPreferenceScalarWhereWithAggregatesInput = {
    AND?: UserPreferenceScalarWhereWithAggregatesInput | UserPreferenceScalarWhereWithAggregatesInput[]
    OR?: UserPreferenceScalarWhereWithAggregatesInput[]
    NOT?: UserPreferenceScalarWhereWithAggregatesInput | UserPreferenceScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"UserPreference"> | string
    userId?: StringWithAggregatesFilter<"UserPreference"> | string
    weekStartDay?: IntWithAggregatesFilter<"UserPreference"> | number
    dayCount?: IntWithAggregatesFilter<"UserPreference"> | number
    theme?: StringWithAggregatesFilter<"UserPreference"> | string
    timezone?: StringWithAggregatesFilter<"UserPreference"> | string
    emailRecap?: BoolWithAggregatesFilter<"UserPreference"> | boolean
    emailReminders?: BoolWithAggregatesFilter<"UserPreference"> | boolean
    mealSlots?: StringWithAggregatesFilter<"UserPreference"> | string
    textSize?: StringWithAggregatesFilter<"UserPreference"> | string
    highContrast?: BoolWithAggregatesFilter<"UserPreference"> | boolean
    reduceMotion?: BoolWithAggregatesFilter<"UserPreference"> | boolean
    underlineLinks?: BoolWithAggregatesFilter<"UserPreference"> | boolean
    strongFocus?: BoolWithAggregatesFilter<"UserPreference"> | boolean
    createdAt?: DateTimeWithAggregatesFilter<"UserPreference"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"UserPreference"> | Date | string
  }

  export type ProgressWhereInput = {
    AND?: ProgressWhereInput | ProgressWhereInput[]
    OR?: ProgressWhereInput[]
    NOT?: ProgressWhereInput | ProgressWhereInput[]
    id?: StringFilter<"Progress"> | string
    userId?: StringFilter<"Progress"> | string
    date?: DateTimeFilter<"Progress"> | Date | string
    weight?: FloatNullableFilter<"Progress"> | number | null
    notes?: StringNullableFilter<"Progress"> | string | null
    createdAt?: DateTimeFilter<"Progress"> | Date | string
    caloriesConsumed?: IntNullableFilter<"Progress"> | number | null
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type ProgressOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    weight?: SortOrderInput | SortOrder
    notes?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    caloriesConsumed?: SortOrderInput | SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type ProgressWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ProgressWhereInput | ProgressWhereInput[]
    OR?: ProgressWhereInput[]
    NOT?: ProgressWhereInput | ProgressWhereInput[]
    userId?: StringFilter<"Progress"> | string
    date?: DateTimeFilter<"Progress"> | Date | string
    weight?: FloatNullableFilter<"Progress"> | number | null
    notes?: StringNullableFilter<"Progress"> | string | null
    createdAt?: DateTimeFilter<"Progress"> | Date | string
    caloriesConsumed?: IntNullableFilter<"Progress"> | number | null
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id">

  export type ProgressOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    weight?: SortOrderInput | SortOrder
    notes?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    caloriesConsumed?: SortOrderInput | SortOrder
    _count?: ProgressCountOrderByAggregateInput
    _avg?: ProgressAvgOrderByAggregateInput
    _max?: ProgressMaxOrderByAggregateInput
    _min?: ProgressMinOrderByAggregateInput
    _sum?: ProgressSumOrderByAggregateInput
  }

  export type ProgressScalarWhereWithAggregatesInput = {
    AND?: ProgressScalarWhereWithAggregatesInput | ProgressScalarWhereWithAggregatesInput[]
    OR?: ProgressScalarWhereWithAggregatesInput[]
    NOT?: ProgressScalarWhereWithAggregatesInput | ProgressScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Progress"> | string
    userId?: StringWithAggregatesFilter<"Progress"> | string
    date?: DateTimeWithAggregatesFilter<"Progress"> | Date | string
    weight?: FloatNullableWithAggregatesFilter<"Progress"> | number | null
    notes?: StringNullableWithAggregatesFilter<"Progress"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"Progress"> | Date | string
    caloriesConsumed?: IntNullableWithAggregatesFilter<"Progress"> | number | null
  }

  export type NotificationWhereInput = {
    AND?: NotificationWhereInput | NotificationWhereInput[]
    OR?: NotificationWhereInput[]
    NOT?: NotificationWhereInput | NotificationWhereInput[]
    id?: StringFilter<"Notification"> | string
    userId?: StringFilter<"Notification"> | string
    type?: StringFilter<"Notification"> | string
    title?: StringFilter<"Notification"> | string
    body?: StringFilter<"Notification"> | string
    href?: StringNullableFilter<"Notification"> | string | null
    readAt?: DateTimeNullableFilter<"Notification"> | Date | string | null
    dedupeKey?: StringNullableFilter<"Notification"> | string | null
    createdAt?: DateTimeFilter<"Notification"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type NotificationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    body?: SortOrder
    href?: SortOrderInput | SortOrder
    readAt?: SortOrderInput | SortOrder
    dedupeKey?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type NotificationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_dedupeKey?: NotificationUserIdDedupeKeyCompoundUniqueInput
    AND?: NotificationWhereInput | NotificationWhereInput[]
    OR?: NotificationWhereInput[]
    NOT?: NotificationWhereInput | NotificationWhereInput[]
    userId?: StringFilter<"Notification"> | string
    type?: StringFilter<"Notification"> | string
    title?: StringFilter<"Notification"> | string
    body?: StringFilter<"Notification"> | string
    href?: StringNullableFilter<"Notification"> | string | null
    readAt?: DateTimeNullableFilter<"Notification"> | Date | string | null
    dedupeKey?: StringNullableFilter<"Notification"> | string | null
    createdAt?: DateTimeFilter<"Notification"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id" | "userId_dedupeKey">

  export type NotificationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    body?: SortOrder
    href?: SortOrderInput | SortOrder
    readAt?: SortOrderInput | SortOrder
    dedupeKey?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: NotificationCountOrderByAggregateInput
    _max?: NotificationMaxOrderByAggregateInput
    _min?: NotificationMinOrderByAggregateInput
  }

  export type NotificationScalarWhereWithAggregatesInput = {
    AND?: NotificationScalarWhereWithAggregatesInput | NotificationScalarWhereWithAggregatesInput[]
    OR?: NotificationScalarWhereWithAggregatesInput[]
    NOT?: NotificationScalarWhereWithAggregatesInput | NotificationScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Notification"> | string
    userId?: StringWithAggregatesFilter<"Notification"> | string
    type?: StringWithAggregatesFilter<"Notification"> | string
    title?: StringWithAggregatesFilter<"Notification"> | string
    body?: StringWithAggregatesFilter<"Notification"> | string
    href?: StringNullableWithAggregatesFilter<"Notification"> | string | null
    readAt?: DateTimeNullableWithAggregatesFilter<"Notification"> | Date | string | null
    dedupeKey?: StringNullableWithAggregatesFilter<"Notification"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"Notification"> | Date | string
  }

  export type EmailLogWhereInput = {
    AND?: EmailLogWhereInput | EmailLogWhereInput[]
    OR?: EmailLogWhereInput[]
    NOT?: EmailLogWhereInput | EmailLogWhereInput[]
    id?: StringFilter<"EmailLog"> | string
    userId?: StringFilter<"EmailLog"> | string
    type?: StringFilter<"EmailLog"> | string
    dedupeKey?: StringFilter<"EmailLog"> | string
    providerId?: StringNullableFilter<"EmailLog"> | string | null
    sentAt?: DateTimeFilter<"EmailLog"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type EmailLogOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    dedupeKey?: SortOrder
    providerId?: SortOrderInput | SortOrder
    sentAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type EmailLogWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_type_dedupeKey?: EmailLogUserIdTypeDedupeKeyCompoundUniqueInput
    AND?: EmailLogWhereInput | EmailLogWhereInput[]
    OR?: EmailLogWhereInput[]
    NOT?: EmailLogWhereInput | EmailLogWhereInput[]
    userId?: StringFilter<"EmailLog"> | string
    type?: StringFilter<"EmailLog"> | string
    dedupeKey?: StringFilter<"EmailLog"> | string
    providerId?: StringNullableFilter<"EmailLog"> | string | null
    sentAt?: DateTimeFilter<"EmailLog"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id" | "userId_type_dedupeKey">

  export type EmailLogOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    dedupeKey?: SortOrder
    providerId?: SortOrderInput | SortOrder
    sentAt?: SortOrder
    _count?: EmailLogCountOrderByAggregateInput
    _max?: EmailLogMaxOrderByAggregateInput
    _min?: EmailLogMinOrderByAggregateInput
  }

  export type EmailLogScalarWhereWithAggregatesInput = {
    AND?: EmailLogScalarWhereWithAggregatesInput | EmailLogScalarWhereWithAggregatesInput[]
    OR?: EmailLogScalarWhereWithAggregatesInput[]
    NOT?: EmailLogScalarWhereWithAggregatesInput | EmailLogScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"EmailLog"> | string
    userId?: StringWithAggregatesFilter<"EmailLog"> | string
    type?: StringWithAggregatesFilter<"EmailLog"> | string
    dedupeKey?: StringWithAggregatesFilter<"EmailLog"> | string
    providerId?: StringNullableWithAggregatesFilter<"EmailLog"> | string | null
    sentAt?: DateTimeWithAggregatesFilter<"EmailLog"> | Date | string
  }

  export type AppLogWhereInput = {
    AND?: AppLogWhereInput | AppLogWhereInput[]
    OR?: AppLogWhereInput[]
    NOT?: AppLogWhereInput | AppLogWhereInput[]
    id?: StringFilter<"AppLog"> | string
    level?: StringFilter<"AppLog"> | string
    event?: StringFilter<"AppLog"> | string
    scope?: StringFilter<"AppLog"> | string
    message?: StringFilter<"AppLog"> | string
    context?: JsonNullableFilter<"AppLog">
    userId?: StringNullableFilter<"AppLog"> | string | null
    route?: StringNullableFilter<"AppLog"> | string | null
    method?: StringNullableFilter<"AppLog"> | string | null
    statusCode?: IntNullableFilter<"AppLog"> | number | null
    durationMs?: IntNullableFilter<"AppLog"> | number | null
    createdAt?: DateTimeFilter<"AppLog"> | Date | string
  }

  export type AppLogOrderByWithRelationInput = {
    id?: SortOrder
    level?: SortOrder
    event?: SortOrder
    scope?: SortOrder
    message?: SortOrder
    context?: SortOrderInput | SortOrder
    userId?: SortOrderInput | SortOrder
    route?: SortOrderInput | SortOrder
    method?: SortOrderInput | SortOrder
    statusCode?: SortOrderInput | SortOrder
    durationMs?: SortOrderInput | SortOrder
    createdAt?: SortOrder
  }

  export type AppLogWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: AppLogWhereInput | AppLogWhereInput[]
    OR?: AppLogWhereInput[]
    NOT?: AppLogWhereInput | AppLogWhereInput[]
    level?: StringFilter<"AppLog"> | string
    event?: StringFilter<"AppLog"> | string
    scope?: StringFilter<"AppLog"> | string
    message?: StringFilter<"AppLog"> | string
    context?: JsonNullableFilter<"AppLog">
    userId?: StringNullableFilter<"AppLog"> | string | null
    route?: StringNullableFilter<"AppLog"> | string | null
    method?: StringNullableFilter<"AppLog"> | string | null
    statusCode?: IntNullableFilter<"AppLog"> | number | null
    durationMs?: IntNullableFilter<"AppLog"> | number | null
    createdAt?: DateTimeFilter<"AppLog"> | Date | string
  }, "id">

  export type AppLogOrderByWithAggregationInput = {
    id?: SortOrder
    level?: SortOrder
    event?: SortOrder
    scope?: SortOrder
    message?: SortOrder
    context?: SortOrderInput | SortOrder
    userId?: SortOrderInput | SortOrder
    route?: SortOrderInput | SortOrder
    method?: SortOrderInput | SortOrder
    statusCode?: SortOrderInput | SortOrder
    durationMs?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: AppLogCountOrderByAggregateInput
    _avg?: AppLogAvgOrderByAggregateInput
    _max?: AppLogMaxOrderByAggregateInput
    _min?: AppLogMinOrderByAggregateInput
    _sum?: AppLogSumOrderByAggregateInput
  }

  export type AppLogScalarWhereWithAggregatesInput = {
    AND?: AppLogScalarWhereWithAggregatesInput | AppLogScalarWhereWithAggregatesInput[]
    OR?: AppLogScalarWhereWithAggregatesInput[]
    NOT?: AppLogScalarWhereWithAggregatesInput | AppLogScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"AppLog"> | string
    level?: StringWithAggregatesFilter<"AppLog"> | string
    event?: StringWithAggregatesFilter<"AppLog"> | string
    scope?: StringWithAggregatesFilter<"AppLog"> | string
    message?: StringWithAggregatesFilter<"AppLog"> | string
    context?: JsonNullableWithAggregatesFilter<"AppLog">
    userId?: StringNullableWithAggregatesFilter<"AppLog"> | string | null
    route?: StringNullableWithAggregatesFilter<"AppLog"> | string | null
    method?: StringNullableWithAggregatesFilter<"AppLog"> | string | null
    statusCode?: IntNullableWithAggregatesFilter<"AppLog"> | number | null
    durationMs?: IntNullableWithAggregatesFilter<"AppLog"> | number | null
    createdAt?: DateTimeWithAggregatesFilter<"AppLog"> | Date | string
  }

  export type UserCreateInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput
  }

  export type UserUncheckedCreateInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressUncheckedCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryUncheckedCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanUncheckedCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionUncheckedCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogUncheckedCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput
  }

  export type UserUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput
  }

  export type UserUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUncheckedUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUncheckedUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUncheckedUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUncheckedUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUncheckedUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput
  }

  export type UserCreateManyInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
  }

  export type UserUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
  }

  export type UserUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
  }

  export type ExercisePlanCreateInput = {
    id?: string
    name: string
    focus: string
    difficulty: string
    durationMinutes: number
    frequencyPerWeek: number
    description?: string | null
    isActive?: boolean
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutExercisePlansInput
    items?: ExercisePlanItemCreateNestedManyWithoutPlanInput
  }

  export type ExercisePlanUncheckedCreateInput = {
    id?: string
    userId: string
    name: string
    focus: string
    difficulty: string
    durationMinutes: number
    frequencyPerWeek: number
    description?: string | null
    isActive?: boolean
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    items?: ExercisePlanItemUncheckedCreateNestedManyWithoutPlanInput
  }

  export type ExercisePlanUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    focus?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    frequencyPerWeek?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutExercisePlansNestedInput
    items?: ExercisePlanItemUpdateManyWithoutPlanNestedInput
  }

  export type ExercisePlanUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    focus?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    frequencyPerWeek?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    items?: ExercisePlanItemUncheckedUpdateManyWithoutPlanNestedInput
  }

  export type ExercisePlanCreateManyInput = {
    id?: string
    userId: string
    name: string
    focus: string
    difficulty: string
    durationMinutes: number
    frequencyPerWeek: number
    description?: string | null
    isActive?: boolean
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExercisePlanUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    focus?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    frequencyPerWeek?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExercisePlanUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    focus?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    frequencyPerWeek?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExercisePlanItemCreateInput = {
    id?: string
    dayOfWeek: number
    order?: number
    name: string
    exerciseId?: string | null
    category?: string
    muscleGroup?: string | null
    sets?: number | null
    reps?: number | null
    durationMinutes?: number | null
    calories?: number | null
    notes?: string | null
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    plan: ExercisePlanCreateNestedOneWithoutItemsInput
    completions?: ExerciseCompletionCreateNestedManyWithoutPlanItemInput
  }

  export type ExercisePlanItemUncheckedCreateInput = {
    id?: string
    planId: string
    dayOfWeek: number
    order?: number
    name: string
    exerciseId?: string | null
    category?: string
    muscleGroup?: string | null
    sets?: number | null
    reps?: number | null
    durationMinutes?: number | null
    calories?: number | null
    notes?: string | null
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    completions?: ExerciseCompletionUncheckedCreateNestedManyWithoutPlanItemInput
  }

  export type ExercisePlanItemUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    dayOfWeek?: IntFieldUpdateOperationsInput | number
    order?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    exerciseId?: NullableStringFieldUpdateOperationsInput | string | null
    category?: StringFieldUpdateOperationsInput | string
    muscleGroup?: NullableStringFieldUpdateOperationsInput | string | null
    sets?: NullableIntFieldUpdateOperationsInput | number | null
    reps?: NullableIntFieldUpdateOperationsInput | number | null
    durationMinutes?: NullableIntFieldUpdateOperationsInput | number | null
    calories?: NullableIntFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    plan?: ExercisePlanUpdateOneRequiredWithoutItemsNestedInput
    completions?: ExerciseCompletionUpdateManyWithoutPlanItemNestedInput
  }

  export type ExercisePlanItemUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    planId?: StringFieldUpdateOperationsInput | string
    dayOfWeek?: IntFieldUpdateOperationsInput | number
    order?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    exerciseId?: NullableStringFieldUpdateOperationsInput | string | null
    category?: StringFieldUpdateOperationsInput | string
    muscleGroup?: NullableStringFieldUpdateOperationsInput | string | null
    sets?: NullableIntFieldUpdateOperationsInput | number | null
    reps?: NullableIntFieldUpdateOperationsInput | number | null
    durationMinutes?: NullableIntFieldUpdateOperationsInput | number | null
    calories?: NullableIntFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    completions?: ExerciseCompletionUncheckedUpdateManyWithoutPlanItemNestedInput
  }

  export type ExercisePlanItemCreateManyInput = {
    id?: string
    planId: string
    dayOfWeek: number
    order?: number
    name: string
    exerciseId?: string | null
    category?: string
    muscleGroup?: string | null
    sets?: number | null
    reps?: number | null
    durationMinutes?: number | null
    calories?: number | null
    notes?: string | null
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExercisePlanItemUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    dayOfWeek?: IntFieldUpdateOperationsInput | number
    order?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    exerciseId?: NullableStringFieldUpdateOperationsInput | string | null
    category?: StringFieldUpdateOperationsInput | string
    muscleGroup?: NullableStringFieldUpdateOperationsInput | string | null
    sets?: NullableIntFieldUpdateOperationsInput | number | null
    reps?: NullableIntFieldUpdateOperationsInput | number | null
    durationMinutes?: NullableIntFieldUpdateOperationsInput | number | null
    calories?: NullableIntFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExercisePlanItemUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    planId?: StringFieldUpdateOperationsInput | string
    dayOfWeek?: IntFieldUpdateOperationsInput | number
    order?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    exerciseId?: NullableStringFieldUpdateOperationsInput | string | null
    category?: StringFieldUpdateOperationsInput | string
    muscleGroup?: NullableStringFieldUpdateOperationsInput | string | null
    sets?: NullableIntFieldUpdateOperationsInput | number | null
    reps?: NullableIntFieldUpdateOperationsInput | number | null
    durationMinutes?: NullableIntFieldUpdateOperationsInput | number | null
    calories?: NullableIntFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseCompletionCreateInput = {
    id?: string
    date: string
    completedAt?: Date | string
    user: UserCreateNestedOneWithoutExerciseCompletionsInput
    planItem: ExercisePlanItemCreateNestedOneWithoutCompletionsInput
  }

  export type ExerciseCompletionUncheckedCreateInput = {
    id?: string
    userId: string
    planItemId: string
    date: string
    completedAt?: Date | string
  }

  export type ExerciseCompletionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutExerciseCompletionsNestedInput
    planItem?: ExercisePlanItemUpdateOneRequiredWithoutCompletionsNestedInput
  }

  export type ExerciseCompletionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    planItemId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseCompletionCreateManyInput = {
    id?: string
    userId: string
    planItemId: string
    date: string
    completedAt?: Date | string
  }

  export type ExerciseCompletionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseCompletionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    planItemId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseActivityCreateInput = {
    id?: string
    date: string
    title: string
    durationMinutes: number
    intensity?: string | null
    replacesPlan?: boolean
    visualDataUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutExerciseActivitiesInput
  }

  export type ExerciseActivityUncheckedCreateInput = {
    id?: string
    userId: string
    date: string
    title: string
    durationMinutes: number
    intensity?: string | null
    replacesPlan?: boolean
    visualDataUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExerciseActivityUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    intensity?: NullableStringFieldUpdateOperationsInput | string | null
    replacesPlan?: BoolFieldUpdateOperationsInput | boolean
    visualDataUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutExerciseActivitiesNestedInput
  }

  export type ExerciseActivityUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    intensity?: NullableStringFieldUpdateOperationsInput | string | null
    replacesPlan?: BoolFieldUpdateOperationsInput | boolean
    visualDataUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseActivityCreateManyInput = {
    id?: string
    userId: string
    date: string
    title: string
    durationMinutes: number
    intensity?: string | null
    replacesPlan?: boolean
    visualDataUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExerciseActivityUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    intensity?: NullableStringFieldUpdateOperationsInput | string | null
    replacesPlan?: BoolFieldUpdateOperationsInput | boolean
    visualDataUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseActivityUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    intensity?: NullableStringFieldUpdateOperationsInput | string | null
    replacesPlan?: BoolFieldUpdateOperationsInput | boolean
    visualDataUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MealEntryCreateInput = {
    id?: string
    date: string
    timestamp?: Date | string
    slot: string
    title: string
    ingredients: JsonNullValueInput | InputJsonValue
    macros: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: string | null
    visualMode?: string
    chatNote?: string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: Date | string | null
    completed?: boolean
    sourceEntryId?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutMealEntriesInput
  }

  export type MealEntryUncheckedCreateInput = {
    id?: string
    userId: string
    date: string
    timestamp?: Date | string
    slot: string
    title: string
    ingredients: JsonNullValueInput | InputJsonValue
    macros: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: string | null
    visualMode?: string
    chatNote?: string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: Date | string | null
    completed?: boolean
    sourceEntryId?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type MealEntryUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    slot?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    ingredients?: JsonNullValueInput | InputJsonValue
    macros?: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: NullableStringFieldUpdateOperationsInput | string | null
    visualMode?: StringFieldUpdateOperationsInput | string
    chatNote?: NullableStringFieldUpdateOperationsInput | string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    sourceEntryId?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutMealEntriesNestedInput
  }

  export type MealEntryUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    slot?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    ingredients?: JsonNullValueInput | InputJsonValue
    macros?: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: NullableStringFieldUpdateOperationsInput | string | null
    visualMode?: StringFieldUpdateOperationsInput | string
    chatNote?: NullableStringFieldUpdateOperationsInput | string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    sourceEntryId?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MealEntryCreateManyInput = {
    id?: string
    userId: string
    date: string
    timestamp?: Date | string
    slot: string
    title: string
    ingredients: JsonNullValueInput | InputJsonValue
    macros: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: string | null
    visualMode?: string
    chatNote?: string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: Date | string | null
    completed?: boolean
    sourceEntryId?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type MealEntryUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    slot?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    ingredients?: JsonNullValueInput | InputJsonValue
    macros?: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: NullableStringFieldUpdateOperationsInput | string | null
    visualMode?: StringFieldUpdateOperationsInput | string
    chatNote?: NullableStringFieldUpdateOperationsInput | string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    sourceEntryId?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MealEntryUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    slot?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    ingredients?: JsonNullValueInput | InputJsonValue
    macros?: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: NullableStringFieldUpdateOperationsInput | string | null
    visualMode?: StringFieldUpdateOperationsInput | string
    chatNote?: NullableStringFieldUpdateOperationsInput | string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    sourceEntryId?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserPreferenceCreateInput = {
    id?: string
    weekStartDay?: number
    dayCount?: number
    theme?: string
    timezone?: string
    emailRecap?: boolean
    emailReminders?: boolean
    mealSlots?: string
    textSize?: string
    highContrast?: boolean
    reduceMotion?: boolean
    underlineLinks?: boolean
    strongFocus?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutPreferencesInput
  }

  export type UserPreferenceUncheckedCreateInput = {
    id?: string
    userId: string
    weekStartDay?: number
    dayCount?: number
    theme?: string
    timezone?: string
    emailRecap?: boolean
    emailReminders?: boolean
    mealSlots?: string
    textSize?: string
    highContrast?: boolean
    reduceMotion?: boolean
    underlineLinks?: boolean
    strongFocus?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserPreferenceUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    weekStartDay?: IntFieldUpdateOperationsInput | number
    dayCount?: IntFieldUpdateOperationsInput | number
    theme?: StringFieldUpdateOperationsInput | string
    timezone?: StringFieldUpdateOperationsInput | string
    emailRecap?: BoolFieldUpdateOperationsInput | boolean
    emailReminders?: BoolFieldUpdateOperationsInput | boolean
    mealSlots?: StringFieldUpdateOperationsInput | string
    textSize?: StringFieldUpdateOperationsInput | string
    highContrast?: BoolFieldUpdateOperationsInput | boolean
    reduceMotion?: BoolFieldUpdateOperationsInput | boolean
    underlineLinks?: BoolFieldUpdateOperationsInput | boolean
    strongFocus?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutPreferencesNestedInput
  }

  export type UserPreferenceUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    weekStartDay?: IntFieldUpdateOperationsInput | number
    dayCount?: IntFieldUpdateOperationsInput | number
    theme?: StringFieldUpdateOperationsInput | string
    timezone?: StringFieldUpdateOperationsInput | string
    emailRecap?: BoolFieldUpdateOperationsInput | boolean
    emailReminders?: BoolFieldUpdateOperationsInput | boolean
    mealSlots?: StringFieldUpdateOperationsInput | string
    textSize?: StringFieldUpdateOperationsInput | string
    highContrast?: BoolFieldUpdateOperationsInput | boolean
    reduceMotion?: BoolFieldUpdateOperationsInput | boolean
    underlineLinks?: BoolFieldUpdateOperationsInput | boolean
    strongFocus?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserPreferenceCreateManyInput = {
    id?: string
    userId: string
    weekStartDay?: number
    dayCount?: number
    theme?: string
    timezone?: string
    emailRecap?: boolean
    emailReminders?: boolean
    mealSlots?: string
    textSize?: string
    highContrast?: boolean
    reduceMotion?: boolean
    underlineLinks?: boolean
    strongFocus?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserPreferenceUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    weekStartDay?: IntFieldUpdateOperationsInput | number
    dayCount?: IntFieldUpdateOperationsInput | number
    theme?: StringFieldUpdateOperationsInput | string
    timezone?: StringFieldUpdateOperationsInput | string
    emailRecap?: BoolFieldUpdateOperationsInput | boolean
    emailReminders?: BoolFieldUpdateOperationsInput | boolean
    mealSlots?: StringFieldUpdateOperationsInput | string
    textSize?: StringFieldUpdateOperationsInput | string
    highContrast?: BoolFieldUpdateOperationsInput | boolean
    reduceMotion?: BoolFieldUpdateOperationsInput | boolean
    underlineLinks?: BoolFieldUpdateOperationsInput | boolean
    strongFocus?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserPreferenceUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    weekStartDay?: IntFieldUpdateOperationsInput | number
    dayCount?: IntFieldUpdateOperationsInput | number
    theme?: StringFieldUpdateOperationsInput | string
    timezone?: StringFieldUpdateOperationsInput | string
    emailRecap?: BoolFieldUpdateOperationsInput | boolean
    emailReminders?: BoolFieldUpdateOperationsInput | boolean
    mealSlots?: StringFieldUpdateOperationsInput | string
    textSize?: StringFieldUpdateOperationsInput | string
    highContrast?: BoolFieldUpdateOperationsInput | boolean
    reduceMotion?: BoolFieldUpdateOperationsInput | boolean
    underlineLinks?: BoolFieldUpdateOperationsInput | boolean
    strongFocus?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProgressCreateInput = {
    id?: string
    date: Date | string
    weight?: number | null
    notes?: string | null
    createdAt?: Date | string
    caloriesConsumed?: number | null
    user: UserCreateNestedOneWithoutProgressInput
  }

  export type ProgressUncheckedCreateInput = {
    id?: string
    userId: string
    date: Date | string
    weight?: number | null
    notes?: string | null
    createdAt?: Date | string
    caloriesConsumed?: number | null
  }

  export type ProgressUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: DateTimeFieldUpdateOperationsInput | Date | string
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    caloriesConsumed?: NullableIntFieldUpdateOperationsInput | number | null
    user?: UserUpdateOneRequiredWithoutProgressNestedInput
  }

  export type ProgressUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    date?: DateTimeFieldUpdateOperationsInput | Date | string
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    caloriesConsumed?: NullableIntFieldUpdateOperationsInput | number | null
  }

  export type ProgressCreateManyInput = {
    id?: string
    userId: string
    date: Date | string
    weight?: number | null
    notes?: string | null
    createdAt?: Date | string
    caloriesConsumed?: number | null
  }

  export type ProgressUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: DateTimeFieldUpdateOperationsInput | Date | string
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    caloriesConsumed?: NullableIntFieldUpdateOperationsInput | number | null
  }

  export type ProgressUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    date?: DateTimeFieldUpdateOperationsInput | Date | string
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    caloriesConsumed?: NullableIntFieldUpdateOperationsInput | number | null
  }

  export type NotificationCreateInput = {
    id?: string
    type: string
    title: string
    body: string
    href?: string | null
    readAt?: Date | string | null
    dedupeKey?: string | null
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutNotificationsInput
  }

  export type NotificationUncheckedCreateInput = {
    id?: string
    userId: string
    type: string
    title: string
    body: string
    href?: string | null
    readAt?: Date | string | null
    dedupeKey?: string | null
    createdAt?: Date | string
  }

  export type NotificationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    href?: NullableStringFieldUpdateOperationsInput | string | null
    readAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    dedupeKey?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutNotificationsNestedInput
  }

  export type NotificationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    href?: NullableStringFieldUpdateOperationsInput | string | null
    readAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    dedupeKey?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationCreateManyInput = {
    id?: string
    userId: string
    type: string
    title: string
    body: string
    href?: string | null
    readAt?: Date | string | null
    dedupeKey?: string | null
    createdAt?: Date | string
  }

  export type NotificationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    href?: NullableStringFieldUpdateOperationsInput | string | null
    readAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    dedupeKey?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    href?: NullableStringFieldUpdateOperationsInput | string | null
    readAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    dedupeKey?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailLogCreateInput = {
    id?: string
    type: string
    dedupeKey: string
    providerId?: string | null
    sentAt?: Date | string
    user: UserCreateNestedOneWithoutEmailLogsInput
  }

  export type EmailLogUncheckedCreateInput = {
    id?: string
    userId: string
    type: string
    dedupeKey: string
    providerId?: string | null
    sentAt?: Date | string
  }

  export type EmailLogUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    dedupeKey?: StringFieldUpdateOperationsInput | string
    providerId?: NullableStringFieldUpdateOperationsInput | string | null
    sentAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutEmailLogsNestedInput
  }

  export type EmailLogUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    dedupeKey?: StringFieldUpdateOperationsInput | string
    providerId?: NullableStringFieldUpdateOperationsInput | string | null
    sentAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailLogCreateManyInput = {
    id?: string
    userId: string
    type: string
    dedupeKey: string
    providerId?: string | null
    sentAt?: Date | string
  }

  export type EmailLogUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    dedupeKey?: StringFieldUpdateOperationsInput | string
    providerId?: NullableStringFieldUpdateOperationsInput | string | null
    sentAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailLogUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    dedupeKey?: StringFieldUpdateOperationsInput | string
    providerId?: NullableStringFieldUpdateOperationsInput | string | null
    sentAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AppLogCreateInput = {
    id?: string
    level: string
    event: string
    scope: string
    message: string
    context?: NullableJsonNullValueInput | InputJsonValue
    userId?: string | null
    route?: string | null
    method?: string | null
    statusCode?: number | null
    durationMs?: number | null
    createdAt?: Date | string
  }

  export type AppLogUncheckedCreateInput = {
    id?: string
    level: string
    event: string
    scope: string
    message: string
    context?: NullableJsonNullValueInput | InputJsonValue
    userId?: string | null
    route?: string | null
    method?: string | null
    statusCode?: number | null
    durationMs?: number | null
    createdAt?: Date | string
  }

  export type AppLogUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    level?: StringFieldUpdateOperationsInput | string
    event?: StringFieldUpdateOperationsInput | string
    scope?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    context?: NullableJsonNullValueInput | InputJsonValue
    userId?: NullableStringFieldUpdateOperationsInput | string | null
    route?: NullableStringFieldUpdateOperationsInput | string | null
    method?: NullableStringFieldUpdateOperationsInput | string | null
    statusCode?: NullableIntFieldUpdateOperationsInput | number | null
    durationMs?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AppLogUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    level?: StringFieldUpdateOperationsInput | string
    event?: StringFieldUpdateOperationsInput | string
    scope?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    context?: NullableJsonNullValueInput | InputJsonValue
    userId?: NullableStringFieldUpdateOperationsInput | string | null
    route?: NullableStringFieldUpdateOperationsInput | string | null
    method?: NullableStringFieldUpdateOperationsInput | string | null
    statusCode?: NullableIntFieldUpdateOperationsInput | number | null
    durationMs?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AppLogCreateManyInput = {
    id?: string
    level: string
    event: string
    scope: string
    message: string
    context?: NullableJsonNullValueInput | InputJsonValue
    userId?: string | null
    route?: string | null
    method?: string | null
    statusCode?: number | null
    durationMs?: number | null
    createdAt?: Date | string
  }

  export type AppLogUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    level?: StringFieldUpdateOperationsInput | string
    event?: StringFieldUpdateOperationsInput | string
    scope?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    context?: NullableJsonNullValueInput | InputJsonValue
    userId?: NullableStringFieldUpdateOperationsInput | string | null
    route?: NullableStringFieldUpdateOperationsInput | string | null
    method?: NullableStringFieldUpdateOperationsInput | string | null
    statusCode?: NullableIntFieldUpdateOperationsInput | number | null
    durationMs?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AppLogUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    level?: StringFieldUpdateOperationsInput | string
    event?: StringFieldUpdateOperationsInput | string
    scope?: StringFieldUpdateOperationsInput | string
    message?: StringFieldUpdateOperationsInput | string
    context?: NullableJsonNullValueInput | InputJsonValue
    userId?: NullableStringFieldUpdateOperationsInput | string | null
    route?: NullableStringFieldUpdateOperationsInput | string | null
    method?: NullableStringFieldUpdateOperationsInput | string | null
    statusCode?: NullableIntFieldUpdateOperationsInput | number | null
    durationMs?: NullableIntFieldUpdateOperationsInput | number | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type IntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type FloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type ProgressListRelationFilter = {
    every?: ProgressWhereInput
    some?: ProgressWhereInput
    none?: ProgressWhereInput
  }

  export type MealEntryListRelationFilter = {
    every?: MealEntryWhereInput
    some?: MealEntryWhereInput
    none?: MealEntryWhereInput
  }

  export type ExercisePlanListRelationFilter = {
    every?: ExercisePlanWhereInput
    some?: ExercisePlanWhereInput
    none?: ExercisePlanWhereInput
  }

  export type ExerciseCompletionListRelationFilter = {
    every?: ExerciseCompletionWhereInput
    some?: ExerciseCompletionWhereInput
    none?: ExerciseCompletionWhereInput
  }

  export type ExerciseActivityListRelationFilter = {
    every?: ExerciseActivityWhereInput
    some?: ExerciseActivityWhereInput
    none?: ExerciseActivityWhereInput
  }

  export type NotificationListRelationFilter = {
    every?: NotificationWhereInput
    some?: NotificationWhereInput
    none?: NotificationWhereInput
  }

  export type EmailLogListRelationFilter = {
    every?: EmailLogWhereInput
    some?: EmailLogWhereInput
    none?: EmailLogWhereInput
  }

  export type UserPreferenceNullableScalarRelationFilter = {
    is?: UserPreferenceWhereInput | null
    isNot?: UserPreferenceWhereInput | null
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type ProgressOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type MealEntryOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ExercisePlanOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ExerciseCompletionOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ExerciseActivityOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type NotificationOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type EmailLogOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type UserCountOrderByAggregateInput = {
    id?: SortOrder
    clerkId?: SortOrder
    email?: SortOrder
    name?: SortOrder
    role?: SortOrder
    age?: SortOrder
    weight?: SortOrder
    goals?: SortOrder
    sex?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    activityLevel?: SortOrder
    height?: SortOrder
    diet_preference?: SortOrder
    targetCalories?: SortOrder
    targetProtein?: SortOrder
    targetCarbs?: SortOrder
    targetFat?: SortOrder
  }

  export type UserAvgOrderByAggregateInput = {
    age?: SortOrder
    weight?: SortOrder
    height?: SortOrder
    targetCalories?: SortOrder
    targetProtein?: SortOrder
    targetCarbs?: SortOrder
    targetFat?: SortOrder
  }

  export type UserMaxOrderByAggregateInput = {
    id?: SortOrder
    clerkId?: SortOrder
    email?: SortOrder
    name?: SortOrder
    role?: SortOrder
    age?: SortOrder
    weight?: SortOrder
    goals?: SortOrder
    sex?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    activityLevel?: SortOrder
    height?: SortOrder
    diet_preference?: SortOrder
    targetCalories?: SortOrder
    targetProtein?: SortOrder
    targetCarbs?: SortOrder
    targetFat?: SortOrder
  }

  export type UserMinOrderByAggregateInput = {
    id?: SortOrder
    clerkId?: SortOrder
    email?: SortOrder
    name?: SortOrder
    role?: SortOrder
    age?: SortOrder
    weight?: SortOrder
    goals?: SortOrder
    sex?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    activityLevel?: SortOrder
    height?: SortOrder
    diet_preference?: SortOrder
    targetCalories?: SortOrder
    targetProtein?: SortOrder
    targetCarbs?: SortOrder
    targetFat?: SortOrder
  }

  export type UserSumOrderByAggregateInput = {
    age?: SortOrder
    weight?: SortOrder
    height?: SortOrder
    targetCalories?: SortOrder
    targetProtein?: SortOrder
    targetCarbs?: SortOrder
    targetFat?: SortOrder
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type IntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type FloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type UserScalarRelationFilter = {
    is?: UserWhereInput
    isNot?: UserWhereInput
  }

  export type ExercisePlanItemListRelationFilter = {
    every?: ExercisePlanItemWhereInput
    some?: ExercisePlanItemWhereInput
    none?: ExercisePlanItemWhereInput
  }

  export type ExercisePlanItemOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ExercisePlanCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    focus?: SortOrder
    difficulty?: SortOrder
    durationMinutes?: SortOrder
    frequencyPerWeek?: SortOrder
    description?: SortOrder
    isActive?: SortOrder
    completed?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ExercisePlanAvgOrderByAggregateInput = {
    durationMinutes?: SortOrder
    frequencyPerWeek?: SortOrder
  }

  export type ExercisePlanMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    focus?: SortOrder
    difficulty?: SortOrder
    durationMinutes?: SortOrder
    frequencyPerWeek?: SortOrder
    description?: SortOrder
    isActive?: SortOrder
    completed?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ExercisePlanMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    focus?: SortOrder
    difficulty?: SortOrder
    durationMinutes?: SortOrder
    frequencyPerWeek?: SortOrder
    description?: SortOrder
    isActive?: SortOrder
    completed?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ExercisePlanSumOrderByAggregateInput = {
    durationMinutes?: SortOrder
    frequencyPerWeek?: SortOrder
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type ExercisePlanScalarRelationFilter = {
    is?: ExercisePlanWhereInput
    isNot?: ExercisePlanWhereInput
  }

  export type ExercisePlanItemCountOrderByAggregateInput = {
    id?: SortOrder
    planId?: SortOrder
    dayOfWeek?: SortOrder
    order?: SortOrder
    name?: SortOrder
    exerciseId?: SortOrder
    category?: SortOrder
    muscleGroup?: SortOrder
    sets?: SortOrder
    reps?: SortOrder
    durationMinutes?: SortOrder
    calories?: SortOrder
    notes?: SortOrder
    completed?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ExercisePlanItemAvgOrderByAggregateInput = {
    dayOfWeek?: SortOrder
    order?: SortOrder
    sets?: SortOrder
    reps?: SortOrder
    durationMinutes?: SortOrder
    calories?: SortOrder
  }

  export type ExercisePlanItemMaxOrderByAggregateInput = {
    id?: SortOrder
    planId?: SortOrder
    dayOfWeek?: SortOrder
    order?: SortOrder
    name?: SortOrder
    exerciseId?: SortOrder
    category?: SortOrder
    muscleGroup?: SortOrder
    sets?: SortOrder
    reps?: SortOrder
    durationMinutes?: SortOrder
    calories?: SortOrder
    notes?: SortOrder
    completed?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ExercisePlanItemMinOrderByAggregateInput = {
    id?: SortOrder
    planId?: SortOrder
    dayOfWeek?: SortOrder
    order?: SortOrder
    name?: SortOrder
    exerciseId?: SortOrder
    category?: SortOrder
    muscleGroup?: SortOrder
    sets?: SortOrder
    reps?: SortOrder
    durationMinutes?: SortOrder
    calories?: SortOrder
    notes?: SortOrder
    completed?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ExercisePlanItemSumOrderByAggregateInput = {
    dayOfWeek?: SortOrder
    order?: SortOrder
    sets?: SortOrder
    reps?: SortOrder
    durationMinutes?: SortOrder
    calories?: SortOrder
  }

  export type ExercisePlanItemScalarRelationFilter = {
    is?: ExercisePlanItemWhereInput
    isNot?: ExercisePlanItemWhereInput
  }

  export type ExerciseCompletionPlanItemIdDateCompoundUniqueInput = {
    planItemId: string
    date: string
  }

  export type ExerciseCompletionCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    planItemId?: SortOrder
    date?: SortOrder
    completedAt?: SortOrder
  }

  export type ExerciseCompletionMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    planItemId?: SortOrder
    date?: SortOrder
    completedAt?: SortOrder
  }

  export type ExerciseCompletionMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    planItemId?: SortOrder
    date?: SortOrder
    completedAt?: SortOrder
  }

  export type ExerciseActivityCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    title?: SortOrder
    durationMinutes?: SortOrder
    intensity?: SortOrder
    replacesPlan?: SortOrder
    visualDataUrl?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ExerciseActivityAvgOrderByAggregateInput = {
    durationMinutes?: SortOrder
  }

  export type ExerciseActivityMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    title?: SortOrder
    durationMinutes?: SortOrder
    intensity?: SortOrder
    replacesPlan?: SortOrder
    visualDataUrl?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ExerciseActivityMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    title?: SortOrder
    durationMinutes?: SortOrder
    intensity?: SortOrder
    replacesPlan?: SortOrder
    visualDataUrl?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ExerciseActivitySumOrderByAggregateInput = {
    durationMinutes?: SortOrder
  }
  export type JsonFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonFilterBase<$PrismaModel>>, 'path'>>

  export type JsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }
  export type JsonNullableFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type MealEntryCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    timestamp?: SortOrder
    slot?: SortOrder
    title?: SortOrder
    ingredients?: SortOrder
    macros?: SortOrder
    assumptions?: SortOrder
    visualUrl?: SortOrder
    visualMode?: SortOrder
    chatNote?: SortOrder
    transcript?: SortOrder
    reviewedAt?: SortOrder
    completed?: SortOrder
    sourceEntryId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type MealEntryMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    timestamp?: SortOrder
    slot?: SortOrder
    title?: SortOrder
    visualUrl?: SortOrder
    visualMode?: SortOrder
    chatNote?: SortOrder
    reviewedAt?: SortOrder
    completed?: SortOrder
    sourceEntryId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type MealEntryMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    timestamp?: SortOrder
    slot?: SortOrder
    title?: SortOrder
    visualUrl?: SortOrder
    visualMode?: SortOrder
    chatNote?: SortOrder
    reviewedAt?: SortOrder
    completed?: SortOrder
    sourceEntryId?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }
  export type JsonWithAggregatesFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedJsonFilter<$PrismaModel>
    _max?: NestedJsonFilter<$PrismaModel>
  }
  export type JsonNullableWithAggregatesFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedJsonNullableFilter<$PrismaModel>
    _max?: NestedJsonNullableFilter<$PrismaModel>
  }

  export type UserPreferenceCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    weekStartDay?: SortOrder
    dayCount?: SortOrder
    theme?: SortOrder
    timezone?: SortOrder
    emailRecap?: SortOrder
    emailReminders?: SortOrder
    mealSlots?: SortOrder
    textSize?: SortOrder
    highContrast?: SortOrder
    reduceMotion?: SortOrder
    underlineLinks?: SortOrder
    strongFocus?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserPreferenceAvgOrderByAggregateInput = {
    weekStartDay?: SortOrder
    dayCount?: SortOrder
  }

  export type UserPreferenceMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    weekStartDay?: SortOrder
    dayCount?: SortOrder
    theme?: SortOrder
    timezone?: SortOrder
    emailRecap?: SortOrder
    emailReminders?: SortOrder
    mealSlots?: SortOrder
    textSize?: SortOrder
    highContrast?: SortOrder
    reduceMotion?: SortOrder
    underlineLinks?: SortOrder
    strongFocus?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserPreferenceMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    weekStartDay?: SortOrder
    dayCount?: SortOrder
    theme?: SortOrder
    timezone?: SortOrder
    emailRecap?: SortOrder
    emailReminders?: SortOrder
    mealSlots?: SortOrder
    textSize?: SortOrder
    highContrast?: SortOrder
    reduceMotion?: SortOrder
    underlineLinks?: SortOrder
    strongFocus?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserPreferenceSumOrderByAggregateInput = {
    weekStartDay?: SortOrder
    dayCount?: SortOrder
  }

  export type ProgressCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    weight?: SortOrder
    notes?: SortOrder
    createdAt?: SortOrder
    caloriesConsumed?: SortOrder
  }

  export type ProgressAvgOrderByAggregateInput = {
    weight?: SortOrder
    caloriesConsumed?: SortOrder
  }

  export type ProgressMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    weight?: SortOrder
    notes?: SortOrder
    createdAt?: SortOrder
    caloriesConsumed?: SortOrder
  }

  export type ProgressMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    date?: SortOrder
    weight?: SortOrder
    notes?: SortOrder
    createdAt?: SortOrder
    caloriesConsumed?: SortOrder
  }

  export type ProgressSumOrderByAggregateInput = {
    weight?: SortOrder
    caloriesConsumed?: SortOrder
  }

  export type NotificationUserIdDedupeKeyCompoundUniqueInput = {
    userId: string
    dedupeKey: string
  }

  export type NotificationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    body?: SortOrder
    href?: SortOrder
    readAt?: SortOrder
    dedupeKey?: SortOrder
    createdAt?: SortOrder
  }

  export type NotificationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    body?: SortOrder
    href?: SortOrder
    readAt?: SortOrder
    dedupeKey?: SortOrder
    createdAt?: SortOrder
  }

  export type NotificationMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    body?: SortOrder
    href?: SortOrder
    readAt?: SortOrder
    dedupeKey?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailLogUserIdTypeDedupeKeyCompoundUniqueInput = {
    userId: string
    type: string
    dedupeKey: string
  }

  export type EmailLogCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    dedupeKey?: SortOrder
    providerId?: SortOrder
    sentAt?: SortOrder
  }

  export type EmailLogMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    dedupeKey?: SortOrder
    providerId?: SortOrder
    sentAt?: SortOrder
  }

  export type EmailLogMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    type?: SortOrder
    dedupeKey?: SortOrder
    providerId?: SortOrder
    sentAt?: SortOrder
  }

  export type AppLogCountOrderByAggregateInput = {
    id?: SortOrder
    level?: SortOrder
    event?: SortOrder
    scope?: SortOrder
    message?: SortOrder
    context?: SortOrder
    userId?: SortOrder
    route?: SortOrder
    method?: SortOrder
    statusCode?: SortOrder
    durationMs?: SortOrder
    createdAt?: SortOrder
  }

  export type AppLogAvgOrderByAggregateInput = {
    statusCode?: SortOrder
    durationMs?: SortOrder
  }

  export type AppLogMaxOrderByAggregateInput = {
    id?: SortOrder
    level?: SortOrder
    event?: SortOrder
    scope?: SortOrder
    message?: SortOrder
    userId?: SortOrder
    route?: SortOrder
    method?: SortOrder
    statusCode?: SortOrder
    durationMs?: SortOrder
    createdAt?: SortOrder
  }

  export type AppLogMinOrderByAggregateInput = {
    id?: SortOrder
    level?: SortOrder
    event?: SortOrder
    scope?: SortOrder
    message?: SortOrder
    userId?: SortOrder
    route?: SortOrder
    method?: SortOrder
    statusCode?: SortOrder
    durationMs?: SortOrder
    createdAt?: SortOrder
  }

  export type AppLogSumOrderByAggregateInput = {
    statusCode?: SortOrder
    durationMs?: SortOrder
  }

  export type ProgressCreateNestedManyWithoutUserInput = {
    create?: XOR<ProgressCreateWithoutUserInput, ProgressUncheckedCreateWithoutUserInput> | ProgressCreateWithoutUserInput[] | ProgressUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ProgressCreateOrConnectWithoutUserInput | ProgressCreateOrConnectWithoutUserInput[]
    createMany?: ProgressCreateManyUserInputEnvelope
    connect?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
  }

  export type MealEntryCreateNestedManyWithoutUserInput = {
    create?: XOR<MealEntryCreateWithoutUserInput, MealEntryUncheckedCreateWithoutUserInput> | MealEntryCreateWithoutUserInput[] | MealEntryUncheckedCreateWithoutUserInput[]
    connectOrCreate?: MealEntryCreateOrConnectWithoutUserInput | MealEntryCreateOrConnectWithoutUserInput[]
    createMany?: MealEntryCreateManyUserInputEnvelope
    connect?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
  }

  export type ExercisePlanCreateNestedManyWithoutUserInput = {
    create?: XOR<ExercisePlanCreateWithoutUserInput, ExercisePlanUncheckedCreateWithoutUserInput> | ExercisePlanCreateWithoutUserInput[] | ExercisePlanUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExercisePlanCreateOrConnectWithoutUserInput | ExercisePlanCreateOrConnectWithoutUserInput[]
    createMany?: ExercisePlanCreateManyUserInputEnvelope
    connect?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
  }

  export type ExerciseCompletionCreateNestedManyWithoutUserInput = {
    create?: XOR<ExerciseCompletionCreateWithoutUserInput, ExerciseCompletionUncheckedCreateWithoutUserInput> | ExerciseCompletionCreateWithoutUserInput[] | ExerciseCompletionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExerciseCompletionCreateOrConnectWithoutUserInput | ExerciseCompletionCreateOrConnectWithoutUserInput[]
    createMany?: ExerciseCompletionCreateManyUserInputEnvelope
    connect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
  }

  export type ExerciseActivityCreateNestedManyWithoutUserInput = {
    create?: XOR<ExerciseActivityCreateWithoutUserInput, ExerciseActivityUncheckedCreateWithoutUserInput> | ExerciseActivityCreateWithoutUserInput[] | ExerciseActivityUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExerciseActivityCreateOrConnectWithoutUserInput | ExerciseActivityCreateOrConnectWithoutUserInput[]
    createMany?: ExerciseActivityCreateManyUserInputEnvelope
    connect?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
  }

  export type NotificationCreateNestedManyWithoutUserInput = {
    create?: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput> | NotificationCreateWithoutUserInput[] | NotificationUncheckedCreateWithoutUserInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[]
    createMany?: NotificationCreateManyUserInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type EmailLogCreateNestedManyWithoutUserInput = {
    create?: XOR<EmailLogCreateWithoutUserInput, EmailLogUncheckedCreateWithoutUserInput> | EmailLogCreateWithoutUserInput[] | EmailLogUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailLogCreateOrConnectWithoutUserInput | EmailLogCreateOrConnectWithoutUserInput[]
    createMany?: EmailLogCreateManyUserInputEnvelope
    connect?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
  }

  export type UserPreferenceCreateNestedOneWithoutUserInput = {
    create?: XOR<UserPreferenceCreateWithoutUserInput, UserPreferenceUncheckedCreateWithoutUserInput>
    connectOrCreate?: UserPreferenceCreateOrConnectWithoutUserInput
    connect?: UserPreferenceWhereUniqueInput
  }

  export type ProgressUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<ProgressCreateWithoutUserInput, ProgressUncheckedCreateWithoutUserInput> | ProgressCreateWithoutUserInput[] | ProgressUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ProgressCreateOrConnectWithoutUserInput | ProgressCreateOrConnectWithoutUserInput[]
    createMany?: ProgressCreateManyUserInputEnvelope
    connect?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
  }

  export type MealEntryUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<MealEntryCreateWithoutUserInput, MealEntryUncheckedCreateWithoutUserInput> | MealEntryCreateWithoutUserInput[] | MealEntryUncheckedCreateWithoutUserInput[]
    connectOrCreate?: MealEntryCreateOrConnectWithoutUserInput | MealEntryCreateOrConnectWithoutUserInput[]
    createMany?: MealEntryCreateManyUserInputEnvelope
    connect?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
  }

  export type ExercisePlanUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<ExercisePlanCreateWithoutUserInput, ExercisePlanUncheckedCreateWithoutUserInput> | ExercisePlanCreateWithoutUserInput[] | ExercisePlanUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExercisePlanCreateOrConnectWithoutUserInput | ExercisePlanCreateOrConnectWithoutUserInput[]
    createMany?: ExercisePlanCreateManyUserInputEnvelope
    connect?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
  }

  export type ExerciseCompletionUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<ExerciseCompletionCreateWithoutUserInput, ExerciseCompletionUncheckedCreateWithoutUserInput> | ExerciseCompletionCreateWithoutUserInput[] | ExerciseCompletionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExerciseCompletionCreateOrConnectWithoutUserInput | ExerciseCompletionCreateOrConnectWithoutUserInput[]
    createMany?: ExerciseCompletionCreateManyUserInputEnvelope
    connect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
  }

  export type ExerciseActivityUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<ExerciseActivityCreateWithoutUserInput, ExerciseActivityUncheckedCreateWithoutUserInput> | ExerciseActivityCreateWithoutUserInput[] | ExerciseActivityUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExerciseActivityCreateOrConnectWithoutUserInput | ExerciseActivityCreateOrConnectWithoutUserInput[]
    createMany?: ExerciseActivityCreateManyUserInputEnvelope
    connect?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
  }

  export type NotificationUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput> | NotificationCreateWithoutUserInput[] | NotificationUncheckedCreateWithoutUserInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[]
    createMany?: NotificationCreateManyUserInputEnvelope
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
  }

  export type EmailLogUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<EmailLogCreateWithoutUserInput, EmailLogUncheckedCreateWithoutUserInput> | EmailLogCreateWithoutUserInput[] | EmailLogUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailLogCreateOrConnectWithoutUserInput | EmailLogCreateOrConnectWithoutUserInput[]
    createMany?: EmailLogCreateManyUserInputEnvelope
    connect?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
  }

  export type UserPreferenceUncheckedCreateNestedOneWithoutUserInput = {
    create?: XOR<UserPreferenceCreateWithoutUserInput, UserPreferenceUncheckedCreateWithoutUserInput>
    connectOrCreate?: UserPreferenceCreateOrConnectWithoutUserInput
    connect?: UserPreferenceWhereUniqueInput
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type NullableIntFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type NullableFloatFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type ProgressUpdateManyWithoutUserNestedInput = {
    create?: XOR<ProgressCreateWithoutUserInput, ProgressUncheckedCreateWithoutUserInput> | ProgressCreateWithoutUserInput[] | ProgressUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ProgressCreateOrConnectWithoutUserInput | ProgressCreateOrConnectWithoutUserInput[]
    upsert?: ProgressUpsertWithWhereUniqueWithoutUserInput | ProgressUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ProgressCreateManyUserInputEnvelope
    set?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
    disconnect?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
    delete?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
    connect?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
    update?: ProgressUpdateWithWhereUniqueWithoutUserInput | ProgressUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ProgressUpdateManyWithWhereWithoutUserInput | ProgressUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ProgressScalarWhereInput | ProgressScalarWhereInput[]
  }

  export type MealEntryUpdateManyWithoutUserNestedInput = {
    create?: XOR<MealEntryCreateWithoutUserInput, MealEntryUncheckedCreateWithoutUserInput> | MealEntryCreateWithoutUserInput[] | MealEntryUncheckedCreateWithoutUserInput[]
    connectOrCreate?: MealEntryCreateOrConnectWithoutUserInput | MealEntryCreateOrConnectWithoutUserInput[]
    upsert?: MealEntryUpsertWithWhereUniqueWithoutUserInput | MealEntryUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: MealEntryCreateManyUserInputEnvelope
    set?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
    disconnect?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
    delete?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
    connect?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
    update?: MealEntryUpdateWithWhereUniqueWithoutUserInput | MealEntryUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: MealEntryUpdateManyWithWhereWithoutUserInput | MealEntryUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: MealEntryScalarWhereInput | MealEntryScalarWhereInput[]
  }

  export type ExercisePlanUpdateManyWithoutUserNestedInput = {
    create?: XOR<ExercisePlanCreateWithoutUserInput, ExercisePlanUncheckedCreateWithoutUserInput> | ExercisePlanCreateWithoutUserInput[] | ExercisePlanUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExercisePlanCreateOrConnectWithoutUserInput | ExercisePlanCreateOrConnectWithoutUserInput[]
    upsert?: ExercisePlanUpsertWithWhereUniqueWithoutUserInput | ExercisePlanUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ExercisePlanCreateManyUserInputEnvelope
    set?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
    disconnect?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
    delete?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
    connect?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
    update?: ExercisePlanUpdateWithWhereUniqueWithoutUserInput | ExercisePlanUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ExercisePlanUpdateManyWithWhereWithoutUserInput | ExercisePlanUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ExercisePlanScalarWhereInput | ExercisePlanScalarWhereInput[]
  }

  export type ExerciseCompletionUpdateManyWithoutUserNestedInput = {
    create?: XOR<ExerciseCompletionCreateWithoutUserInput, ExerciseCompletionUncheckedCreateWithoutUserInput> | ExerciseCompletionCreateWithoutUserInput[] | ExerciseCompletionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExerciseCompletionCreateOrConnectWithoutUserInput | ExerciseCompletionCreateOrConnectWithoutUserInput[]
    upsert?: ExerciseCompletionUpsertWithWhereUniqueWithoutUserInput | ExerciseCompletionUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ExerciseCompletionCreateManyUserInputEnvelope
    set?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    disconnect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    delete?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    connect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    update?: ExerciseCompletionUpdateWithWhereUniqueWithoutUserInput | ExerciseCompletionUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ExerciseCompletionUpdateManyWithWhereWithoutUserInput | ExerciseCompletionUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ExerciseCompletionScalarWhereInput | ExerciseCompletionScalarWhereInput[]
  }

  export type ExerciseActivityUpdateManyWithoutUserNestedInput = {
    create?: XOR<ExerciseActivityCreateWithoutUserInput, ExerciseActivityUncheckedCreateWithoutUserInput> | ExerciseActivityCreateWithoutUserInput[] | ExerciseActivityUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExerciseActivityCreateOrConnectWithoutUserInput | ExerciseActivityCreateOrConnectWithoutUserInput[]
    upsert?: ExerciseActivityUpsertWithWhereUniqueWithoutUserInput | ExerciseActivityUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ExerciseActivityCreateManyUserInputEnvelope
    set?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
    disconnect?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
    delete?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
    connect?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
    update?: ExerciseActivityUpdateWithWhereUniqueWithoutUserInput | ExerciseActivityUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ExerciseActivityUpdateManyWithWhereWithoutUserInput | ExerciseActivityUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ExerciseActivityScalarWhereInput | ExerciseActivityScalarWhereInput[]
  }

  export type NotificationUpdateManyWithoutUserNestedInput = {
    create?: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput> | NotificationCreateWithoutUserInput[] | NotificationUncheckedCreateWithoutUserInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutUserInput | NotificationUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: NotificationCreateManyUserInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutUserInput | NotificationUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutUserInput | NotificationUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type EmailLogUpdateManyWithoutUserNestedInput = {
    create?: XOR<EmailLogCreateWithoutUserInput, EmailLogUncheckedCreateWithoutUserInput> | EmailLogCreateWithoutUserInput[] | EmailLogUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailLogCreateOrConnectWithoutUserInput | EmailLogCreateOrConnectWithoutUserInput[]
    upsert?: EmailLogUpsertWithWhereUniqueWithoutUserInput | EmailLogUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: EmailLogCreateManyUserInputEnvelope
    set?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
    disconnect?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
    delete?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
    connect?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
    update?: EmailLogUpdateWithWhereUniqueWithoutUserInput | EmailLogUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: EmailLogUpdateManyWithWhereWithoutUserInput | EmailLogUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: EmailLogScalarWhereInput | EmailLogScalarWhereInput[]
  }

  export type UserPreferenceUpdateOneWithoutUserNestedInput = {
    create?: XOR<UserPreferenceCreateWithoutUserInput, UserPreferenceUncheckedCreateWithoutUserInput>
    connectOrCreate?: UserPreferenceCreateOrConnectWithoutUserInput
    upsert?: UserPreferenceUpsertWithoutUserInput
    disconnect?: UserPreferenceWhereInput | boolean
    delete?: UserPreferenceWhereInput | boolean
    connect?: UserPreferenceWhereUniqueInput
    update?: XOR<XOR<UserPreferenceUpdateToOneWithWhereWithoutUserInput, UserPreferenceUpdateWithoutUserInput>, UserPreferenceUncheckedUpdateWithoutUserInput>
  }

  export type ProgressUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<ProgressCreateWithoutUserInput, ProgressUncheckedCreateWithoutUserInput> | ProgressCreateWithoutUserInput[] | ProgressUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ProgressCreateOrConnectWithoutUserInput | ProgressCreateOrConnectWithoutUserInput[]
    upsert?: ProgressUpsertWithWhereUniqueWithoutUserInput | ProgressUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ProgressCreateManyUserInputEnvelope
    set?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
    disconnect?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
    delete?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
    connect?: ProgressWhereUniqueInput | ProgressWhereUniqueInput[]
    update?: ProgressUpdateWithWhereUniqueWithoutUserInput | ProgressUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ProgressUpdateManyWithWhereWithoutUserInput | ProgressUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ProgressScalarWhereInput | ProgressScalarWhereInput[]
  }

  export type MealEntryUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<MealEntryCreateWithoutUserInput, MealEntryUncheckedCreateWithoutUserInput> | MealEntryCreateWithoutUserInput[] | MealEntryUncheckedCreateWithoutUserInput[]
    connectOrCreate?: MealEntryCreateOrConnectWithoutUserInput | MealEntryCreateOrConnectWithoutUserInput[]
    upsert?: MealEntryUpsertWithWhereUniqueWithoutUserInput | MealEntryUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: MealEntryCreateManyUserInputEnvelope
    set?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
    disconnect?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
    delete?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
    connect?: MealEntryWhereUniqueInput | MealEntryWhereUniqueInput[]
    update?: MealEntryUpdateWithWhereUniqueWithoutUserInput | MealEntryUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: MealEntryUpdateManyWithWhereWithoutUserInput | MealEntryUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: MealEntryScalarWhereInput | MealEntryScalarWhereInput[]
  }

  export type ExercisePlanUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<ExercisePlanCreateWithoutUserInput, ExercisePlanUncheckedCreateWithoutUserInput> | ExercisePlanCreateWithoutUserInput[] | ExercisePlanUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExercisePlanCreateOrConnectWithoutUserInput | ExercisePlanCreateOrConnectWithoutUserInput[]
    upsert?: ExercisePlanUpsertWithWhereUniqueWithoutUserInput | ExercisePlanUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ExercisePlanCreateManyUserInputEnvelope
    set?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
    disconnect?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
    delete?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
    connect?: ExercisePlanWhereUniqueInput | ExercisePlanWhereUniqueInput[]
    update?: ExercisePlanUpdateWithWhereUniqueWithoutUserInput | ExercisePlanUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ExercisePlanUpdateManyWithWhereWithoutUserInput | ExercisePlanUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ExercisePlanScalarWhereInput | ExercisePlanScalarWhereInput[]
  }

  export type ExerciseCompletionUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<ExerciseCompletionCreateWithoutUserInput, ExerciseCompletionUncheckedCreateWithoutUserInput> | ExerciseCompletionCreateWithoutUserInput[] | ExerciseCompletionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExerciseCompletionCreateOrConnectWithoutUserInput | ExerciseCompletionCreateOrConnectWithoutUserInput[]
    upsert?: ExerciseCompletionUpsertWithWhereUniqueWithoutUserInput | ExerciseCompletionUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ExerciseCompletionCreateManyUserInputEnvelope
    set?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    disconnect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    delete?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    connect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    update?: ExerciseCompletionUpdateWithWhereUniqueWithoutUserInput | ExerciseCompletionUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ExerciseCompletionUpdateManyWithWhereWithoutUserInput | ExerciseCompletionUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ExerciseCompletionScalarWhereInput | ExerciseCompletionScalarWhereInput[]
  }

  export type ExerciseActivityUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<ExerciseActivityCreateWithoutUserInput, ExerciseActivityUncheckedCreateWithoutUserInput> | ExerciseActivityCreateWithoutUserInput[] | ExerciseActivityUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ExerciseActivityCreateOrConnectWithoutUserInput | ExerciseActivityCreateOrConnectWithoutUserInput[]
    upsert?: ExerciseActivityUpsertWithWhereUniqueWithoutUserInput | ExerciseActivityUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ExerciseActivityCreateManyUserInputEnvelope
    set?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
    disconnect?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
    delete?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
    connect?: ExerciseActivityWhereUniqueInput | ExerciseActivityWhereUniqueInput[]
    update?: ExerciseActivityUpdateWithWhereUniqueWithoutUserInput | ExerciseActivityUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ExerciseActivityUpdateManyWithWhereWithoutUserInput | ExerciseActivityUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ExerciseActivityScalarWhereInput | ExerciseActivityScalarWhereInput[]
  }

  export type NotificationUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput> | NotificationCreateWithoutUserInput[] | NotificationUncheckedCreateWithoutUserInput[]
    connectOrCreate?: NotificationCreateOrConnectWithoutUserInput | NotificationCreateOrConnectWithoutUserInput[]
    upsert?: NotificationUpsertWithWhereUniqueWithoutUserInput | NotificationUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: NotificationCreateManyUserInputEnvelope
    set?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    disconnect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    delete?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    connect?: NotificationWhereUniqueInput | NotificationWhereUniqueInput[]
    update?: NotificationUpdateWithWhereUniqueWithoutUserInput | NotificationUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: NotificationUpdateManyWithWhereWithoutUserInput | NotificationUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
  }

  export type EmailLogUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<EmailLogCreateWithoutUserInput, EmailLogUncheckedCreateWithoutUserInput> | EmailLogCreateWithoutUserInput[] | EmailLogUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailLogCreateOrConnectWithoutUserInput | EmailLogCreateOrConnectWithoutUserInput[]
    upsert?: EmailLogUpsertWithWhereUniqueWithoutUserInput | EmailLogUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: EmailLogCreateManyUserInputEnvelope
    set?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
    disconnect?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
    delete?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
    connect?: EmailLogWhereUniqueInput | EmailLogWhereUniqueInput[]
    update?: EmailLogUpdateWithWhereUniqueWithoutUserInput | EmailLogUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: EmailLogUpdateManyWithWhereWithoutUserInput | EmailLogUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: EmailLogScalarWhereInput | EmailLogScalarWhereInput[]
  }

  export type UserPreferenceUncheckedUpdateOneWithoutUserNestedInput = {
    create?: XOR<UserPreferenceCreateWithoutUserInput, UserPreferenceUncheckedCreateWithoutUserInput>
    connectOrCreate?: UserPreferenceCreateOrConnectWithoutUserInput
    upsert?: UserPreferenceUpsertWithoutUserInput
    disconnect?: UserPreferenceWhereInput | boolean
    delete?: UserPreferenceWhereInput | boolean
    connect?: UserPreferenceWhereUniqueInput
    update?: XOR<XOR<UserPreferenceUpdateToOneWithWhereWithoutUserInput, UserPreferenceUpdateWithoutUserInput>, UserPreferenceUncheckedUpdateWithoutUserInput>
  }

  export type UserCreateNestedOneWithoutExercisePlansInput = {
    create?: XOR<UserCreateWithoutExercisePlansInput, UserUncheckedCreateWithoutExercisePlansInput>
    connectOrCreate?: UserCreateOrConnectWithoutExercisePlansInput
    connect?: UserWhereUniqueInput
  }

  export type ExercisePlanItemCreateNestedManyWithoutPlanInput = {
    create?: XOR<ExercisePlanItemCreateWithoutPlanInput, ExercisePlanItemUncheckedCreateWithoutPlanInput> | ExercisePlanItemCreateWithoutPlanInput[] | ExercisePlanItemUncheckedCreateWithoutPlanInput[]
    connectOrCreate?: ExercisePlanItemCreateOrConnectWithoutPlanInput | ExercisePlanItemCreateOrConnectWithoutPlanInput[]
    createMany?: ExercisePlanItemCreateManyPlanInputEnvelope
    connect?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
  }

  export type ExercisePlanItemUncheckedCreateNestedManyWithoutPlanInput = {
    create?: XOR<ExercisePlanItemCreateWithoutPlanInput, ExercisePlanItemUncheckedCreateWithoutPlanInput> | ExercisePlanItemCreateWithoutPlanInput[] | ExercisePlanItemUncheckedCreateWithoutPlanInput[]
    connectOrCreate?: ExercisePlanItemCreateOrConnectWithoutPlanInput | ExercisePlanItemCreateOrConnectWithoutPlanInput[]
    createMany?: ExercisePlanItemCreateManyPlanInputEnvelope
    connect?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type UserUpdateOneRequiredWithoutExercisePlansNestedInput = {
    create?: XOR<UserCreateWithoutExercisePlansInput, UserUncheckedCreateWithoutExercisePlansInput>
    connectOrCreate?: UserCreateOrConnectWithoutExercisePlansInput
    upsert?: UserUpsertWithoutExercisePlansInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutExercisePlansInput, UserUpdateWithoutExercisePlansInput>, UserUncheckedUpdateWithoutExercisePlansInput>
  }

  export type ExercisePlanItemUpdateManyWithoutPlanNestedInput = {
    create?: XOR<ExercisePlanItemCreateWithoutPlanInput, ExercisePlanItemUncheckedCreateWithoutPlanInput> | ExercisePlanItemCreateWithoutPlanInput[] | ExercisePlanItemUncheckedCreateWithoutPlanInput[]
    connectOrCreate?: ExercisePlanItemCreateOrConnectWithoutPlanInput | ExercisePlanItemCreateOrConnectWithoutPlanInput[]
    upsert?: ExercisePlanItemUpsertWithWhereUniqueWithoutPlanInput | ExercisePlanItemUpsertWithWhereUniqueWithoutPlanInput[]
    createMany?: ExercisePlanItemCreateManyPlanInputEnvelope
    set?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
    disconnect?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
    delete?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
    connect?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
    update?: ExercisePlanItemUpdateWithWhereUniqueWithoutPlanInput | ExercisePlanItemUpdateWithWhereUniqueWithoutPlanInput[]
    updateMany?: ExercisePlanItemUpdateManyWithWhereWithoutPlanInput | ExercisePlanItemUpdateManyWithWhereWithoutPlanInput[]
    deleteMany?: ExercisePlanItemScalarWhereInput | ExercisePlanItemScalarWhereInput[]
  }

  export type ExercisePlanItemUncheckedUpdateManyWithoutPlanNestedInput = {
    create?: XOR<ExercisePlanItemCreateWithoutPlanInput, ExercisePlanItemUncheckedCreateWithoutPlanInput> | ExercisePlanItemCreateWithoutPlanInput[] | ExercisePlanItemUncheckedCreateWithoutPlanInput[]
    connectOrCreate?: ExercisePlanItemCreateOrConnectWithoutPlanInput | ExercisePlanItemCreateOrConnectWithoutPlanInput[]
    upsert?: ExercisePlanItemUpsertWithWhereUniqueWithoutPlanInput | ExercisePlanItemUpsertWithWhereUniqueWithoutPlanInput[]
    createMany?: ExercisePlanItemCreateManyPlanInputEnvelope
    set?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
    disconnect?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
    delete?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
    connect?: ExercisePlanItemWhereUniqueInput | ExercisePlanItemWhereUniqueInput[]
    update?: ExercisePlanItemUpdateWithWhereUniqueWithoutPlanInput | ExercisePlanItemUpdateWithWhereUniqueWithoutPlanInput[]
    updateMany?: ExercisePlanItemUpdateManyWithWhereWithoutPlanInput | ExercisePlanItemUpdateManyWithWhereWithoutPlanInput[]
    deleteMany?: ExercisePlanItemScalarWhereInput | ExercisePlanItemScalarWhereInput[]
  }

  export type ExercisePlanCreateNestedOneWithoutItemsInput = {
    create?: XOR<ExercisePlanCreateWithoutItemsInput, ExercisePlanUncheckedCreateWithoutItemsInput>
    connectOrCreate?: ExercisePlanCreateOrConnectWithoutItemsInput
    connect?: ExercisePlanWhereUniqueInput
  }

  export type ExerciseCompletionCreateNestedManyWithoutPlanItemInput = {
    create?: XOR<ExerciseCompletionCreateWithoutPlanItemInput, ExerciseCompletionUncheckedCreateWithoutPlanItemInput> | ExerciseCompletionCreateWithoutPlanItemInput[] | ExerciseCompletionUncheckedCreateWithoutPlanItemInput[]
    connectOrCreate?: ExerciseCompletionCreateOrConnectWithoutPlanItemInput | ExerciseCompletionCreateOrConnectWithoutPlanItemInput[]
    createMany?: ExerciseCompletionCreateManyPlanItemInputEnvelope
    connect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
  }

  export type ExerciseCompletionUncheckedCreateNestedManyWithoutPlanItemInput = {
    create?: XOR<ExerciseCompletionCreateWithoutPlanItemInput, ExerciseCompletionUncheckedCreateWithoutPlanItemInput> | ExerciseCompletionCreateWithoutPlanItemInput[] | ExerciseCompletionUncheckedCreateWithoutPlanItemInput[]
    connectOrCreate?: ExerciseCompletionCreateOrConnectWithoutPlanItemInput | ExerciseCompletionCreateOrConnectWithoutPlanItemInput[]
    createMany?: ExerciseCompletionCreateManyPlanItemInputEnvelope
    connect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
  }

  export type ExercisePlanUpdateOneRequiredWithoutItemsNestedInput = {
    create?: XOR<ExercisePlanCreateWithoutItemsInput, ExercisePlanUncheckedCreateWithoutItemsInput>
    connectOrCreate?: ExercisePlanCreateOrConnectWithoutItemsInput
    upsert?: ExercisePlanUpsertWithoutItemsInput
    connect?: ExercisePlanWhereUniqueInput
    update?: XOR<XOR<ExercisePlanUpdateToOneWithWhereWithoutItemsInput, ExercisePlanUpdateWithoutItemsInput>, ExercisePlanUncheckedUpdateWithoutItemsInput>
  }

  export type ExerciseCompletionUpdateManyWithoutPlanItemNestedInput = {
    create?: XOR<ExerciseCompletionCreateWithoutPlanItemInput, ExerciseCompletionUncheckedCreateWithoutPlanItemInput> | ExerciseCompletionCreateWithoutPlanItemInput[] | ExerciseCompletionUncheckedCreateWithoutPlanItemInput[]
    connectOrCreate?: ExerciseCompletionCreateOrConnectWithoutPlanItemInput | ExerciseCompletionCreateOrConnectWithoutPlanItemInput[]
    upsert?: ExerciseCompletionUpsertWithWhereUniqueWithoutPlanItemInput | ExerciseCompletionUpsertWithWhereUniqueWithoutPlanItemInput[]
    createMany?: ExerciseCompletionCreateManyPlanItemInputEnvelope
    set?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    disconnect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    delete?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    connect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    update?: ExerciseCompletionUpdateWithWhereUniqueWithoutPlanItemInput | ExerciseCompletionUpdateWithWhereUniqueWithoutPlanItemInput[]
    updateMany?: ExerciseCompletionUpdateManyWithWhereWithoutPlanItemInput | ExerciseCompletionUpdateManyWithWhereWithoutPlanItemInput[]
    deleteMany?: ExerciseCompletionScalarWhereInput | ExerciseCompletionScalarWhereInput[]
  }

  export type ExerciseCompletionUncheckedUpdateManyWithoutPlanItemNestedInput = {
    create?: XOR<ExerciseCompletionCreateWithoutPlanItemInput, ExerciseCompletionUncheckedCreateWithoutPlanItemInput> | ExerciseCompletionCreateWithoutPlanItemInput[] | ExerciseCompletionUncheckedCreateWithoutPlanItemInput[]
    connectOrCreate?: ExerciseCompletionCreateOrConnectWithoutPlanItemInput | ExerciseCompletionCreateOrConnectWithoutPlanItemInput[]
    upsert?: ExerciseCompletionUpsertWithWhereUniqueWithoutPlanItemInput | ExerciseCompletionUpsertWithWhereUniqueWithoutPlanItemInput[]
    createMany?: ExerciseCompletionCreateManyPlanItemInputEnvelope
    set?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    disconnect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    delete?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    connect?: ExerciseCompletionWhereUniqueInput | ExerciseCompletionWhereUniqueInput[]
    update?: ExerciseCompletionUpdateWithWhereUniqueWithoutPlanItemInput | ExerciseCompletionUpdateWithWhereUniqueWithoutPlanItemInput[]
    updateMany?: ExerciseCompletionUpdateManyWithWhereWithoutPlanItemInput | ExerciseCompletionUpdateManyWithWhereWithoutPlanItemInput[]
    deleteMany?: ExerciseCompletionScalarWhereInput | ExerciseCompletionScalarWhereInput[]
  }

  export type UserCreateNestedOneWithoutExerciseCompletionsInput = {
    create?: XOR<UserCreateWithoutExerciseCompletionsInput, UserUncheckedCreateWithoutExerciseCompletionsInput>
    connectOrCreate?: UserCreateOrConnectWithoutExerciseCompletionsInput
    connect?: UserWhereUniqueInput
  }

  export type ExercisePlanItemCreateNestedOneWithoutCompletionsInput = {
    create?: XOR<ExercisePlanItemCreateWithoutCompletionsInput, ExercisePlanItemUncheckedCreateWithoutCompletionsInput>
    connectOrCreate?: ExercisePlanItemCreateOrConnectWithoutCompletionsInput
    connect?: ExercisePlanItemWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutExerciseCompletionsNestedInput = {
    create?: XOR<UserCreateWithoutExerciseCompletionsInput, UserUncheckedCreateWithoutExerciseCompletionsInput>
    connectOrCreate?: UserCreateOrConnectWithoutExerciseCompletionsInput
    upsert?: UserUpsertWithoutExerciseCompletionsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutExerciseCompletionsInput, UserUpdateWithoutExerciseCompletionsInput>, UserUncheckedUpdateWithoutExerciseCompletionsInput>
  }

  export type ExercisePlanItemUpdateOneRequiredWithoutCompletionsNestedInput = {
    create?: XOR<ExercisePlanItemCreateWithoutCompletionsInput, ExercisePlanItemUncheckedCreateWithoutCompletionsInput>
    connectOrCreate?: ExercisePlanItemCreateOrConnectWithoutCompletionsInput
    upsert?: ExercisePlanItemUpsertWithoutCompletionsInput
    connect?: ExercisePlanItemWhereUniqueInput
    update?: XOR<XOR<ExercisePlanItemUpdateToOneWithWhereWithoutCompletionsInput, ExercisePlanItemUpdateWithoutCompletionsInput>, ExercisePlanItemUncheckedUpdateWithoutCompletionsInput>
  }

  export type UserCreateNestedOneWithoutExerciseActivitiesInput = {
    create?: XOR<UserCreateWithoutExerciseActivitiesInput, UserUncheckedCreateWithoutExerciseActivitiesInput>
    connectOrCreate?: UserCreateOrConnectWithoutExerciseActivitiesInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutExerciseActivitiesNestedInput = {
    create?: XOR<UserCreateWithoutExerciseActivitiesInput, UserUncheckedCreateWithoutExerciseActivitiesInput>
    connectOrCreate?: UserCreateOrConnectWithoutExerciseActivitiesInput
    upsert?: UserUpsertWithoutExerciseActivitiesInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutExerciseActivitiesInput, UserUpdateWithoutExerciseActivitiesInput>, UserUncheckedUpdateWithoutExerciseActivitiesInput>
  }

  export type UserCreateNestedOneWithoutMealEntriesInput = {
    create?: XOR<UserCreateWithoutMealEntriesInput, UserUncheckedCreateWithoutMealEntriesInput>
    connectOrCreate?: UserCreateOrConnectWithoutMealEntriesInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutMealEntriesNestedInput = {
    create?: XOR<UserCreateWithoutMealEntriesInput, UserUncheckedCreateWithoutMealEntriesInput>
    connectOrCreate?: UserCreateOrConnectWithoutMealEntriesInput
    upsert?: UserUpsertWithoutMealEntriesInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutMealEntriesInput, UserUpdateWithoutMealEntriesInput>, UserUncheckedUpdateWithoutMealEntriesInput>
  }

  export type UserCreateNestedOneWithoutPreferencesInput = {
    create?: XOR<UserCreateWithoutPreferencesInput, UserUncheckedCreateWithoutPreferencesInput>
    connectOrCreate?: UserCreateOrConnectWithoutPreferencesInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutPreferencesNestedInput = {
    create?: XOR<UserCreateWithoutPreferencesInput, UserUncheckedCreateWithoutPreferencesInput>
    connectOrCreate?: UserCreateOrConnectWithoutPreferencesInput
    upsert?: UserUpsertWithoutPreferencesInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutPreferencesInput, UserUpdateWithoutPreferencesInput>, UserUncheckedUpdateWithoutPreferencesInput>
  }

  export type UserCreateNestedOneWithoutProgressInput = {
    create?: XOR<UserCreateWithoutProgressInput, UserUncheckedCreateWithoutProgressInput>
    connectOrCreate?: UserCreateOrConnectWithoutProgressInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutProgressNestedInput = {
    create?: XOR<UserCreateWithoutProgressInput, UserUncheckedCreateWithoutProgressInput>
    connectOrCreate?: UserCreateOrConnectWithoutProgressInput
    upsert?: UserUpsertWithoutProgressInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutProgressInput, UserUpdateWithoutProgressInput>, UserUncheckedUpdateWithoutProgressInput>
  }

  export type UserCreateNestedOneWithoutNotificationsInput = {
    create?: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutNotificationsInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutNotificationsNestedInput = {
    create?: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
    connectOrCreate?: UserCreateOrConnectWithoutNotificationsInput
    upsert?: UserUpsertWithoutNotificationsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutNotificationsInput, UserUpdateWithoutNotificationsInput>, UserUncheckedUpdateWithoutNotificationsInput>
  }

  export type UserCreateNestedOneWithoutEmailLogsInput = {
    create?: XOR<UserCreateWithoutEmailLogsInput, UserUncheckedCreateWithoutEmailLogsInput>
    connectOrCreate?: UserCreateOrConnectWithoutEmailLogsInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutEmailLogsNestedInput = {
    create?: XOR<UserCreateWithoutEmailLogsInput, UserUncheckedCreateWithoutEmailLogsInput>
    connectOrCreate?: UserCreateOrConnectWithoutEmailLogsInput
    upsert?: UserUpsertWithoutEmailLogsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutEmailLogsInput, UserUpdateWithoutEmailLogsInput>, UserUncheckedUpdateWithoutEmailLogsInput>
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type NestedFloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }
  export type NestedJsonFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<NestedJsonFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }
  export type NestedJsonNullableFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<NestedJsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type ProgressCreateWithoutUserInput = {
    id?: string
    date: Date | string
    weight?: number | null
    notes?: string | null
    createdAt?: Date | string
    caloriesConsumed?: number | null
  }

  export type ProgressUncheckedCreateWithoutUserInput = {
    id?: string
    date: Date | string
    weight?: number | null
    notes?: string | null
    createdAt?: Date | string
    caloriesConsumed?: number | null
  }

  export type ProgressCreateOrConnectWithoutUserInput = {
    where: ProgressWhereUniqueInput
    create: XOR<ProgressCreateWithoutUserInput, ProgressUncheckedCreateWithoutUserInput>
  }

  export type ProgressCreateManyUserInputEnvelope = {
    data: ProgressCreateManyUserInput | ProgressCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type MealEntryCreateWithoutUserInput = {
    id?: string
    date: string
    timestamp?: Date | string
    slot: string
    title: string
    ingredients: JsonNullValueInput | InputJsonValue
    macros: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: string | null
    visualMode?: string
    chatNote?: string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: Date | string | null
    completed?: boolean
    sourceEntryId?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type MealEntryUncheckedCreateWithoutUserInput = {
    id?: string
    date: string
    timestamp?: Date | string
    slot: string
    title: string
    ingredients: JsonNullValueInput | InputJsonValue
    macros: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: string | null
    visualMode?: string
    chatNote?: string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: Date | string | null
    completed?: boolean
    sourceEntryId?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type MealEntryCreateOrConnectWithoutUserInput = {
    where: MealEntryWhereUniqueInput
    create: XOR<MealEntryCreateWithoutUserInput, MealEntryUncheckedCreateWithoutUserInput>
  }

  export type MealEntryCreateManyUserInputEnvelope = {
    data: MealEntryCreateManyUserInput | MealEntryCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type ExercisePlanCreateWithoutUserInput = {
    id?: string
    name: string
    focus: string
    difficulty: string
    durationMinutes: number
    frequencyPerWeek: number
    description?: string | null
    isActive?: boolean
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    items?: ExercisePlanItemCreateNestedManyWithoutPlanInput
  }

  export type ExercisePlanUncheckedCreateWithoutUserInput = {
    id?: string
    name: string
    focus: string
    difficulty: string
    durationMinutes: number
    frequencyPerWeek: number
    description?: string | null
    isActive?: boolean
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    items?: ExercisePlanItemUncheckedCreateNestedManyWithoutPlanInput
  }

  export type ExercisePlanCreateOrConnectWithoutUserInput = {
    where: ExercisePlanWhereUniqueInput
    create: XOR<ExercisePlanCreateWithoutUserInput, ExercisePlanUncheckedCreateWithoutUserInput>
  }

  export type ExercisePlanCreateManyUserInputEnvelope = {
    data: ExercisePlanCreateManyUserInput | ExercisePlanCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type ExerciseCompletionCreateWithoutUserInput = {
    id?: string
    date: string
    completedAt?: Date | string
    planItem: ExercisePlanItemCreateNestedOneWithoutCompletionsInput
  }

  export type ExerciseCompletionUncheckedCreateWithoutUserInput = {
    id?: string
    planItemId: string
    date: string
    completedAt?: Date | string
  }

  export type ExerciseCompletionCreateOrConnectWithoutUserInput = {
    where: ExerciseCompletionWhereUniqueInput
    create: XOR<ExerciseCompletionCreateWithoutUserInput, ExerciseCompletionUncheckedCreateWithoutUserInput>
  }

  export type ExerciseCompletionCreateManyUserInputEnvelope = {
    data: ExerciseCompletionCreateManyUserInput | ExerciseCompletionCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type ExerciseActivityCreateWithoutUserInput = {
    id?: string
    date: string
    title: string
    durationMinutes: number
    intensity?: string | null
    replacesPlan?: boolean
    visualDataUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExerciseActivityUncheckedCreateWithoutUserInput = {
    id?: string
    date: string
    title: string
    durationMinutes: number
    intensity?: string | null
    replacesPlan?: boolean
    visualDataUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExerciseActivityCreateOrConnectWithoutUserInput = {
    where: ExerciseActivityWhereUniqueInput
    create: XOR<ExerciseActivityCreateWithoutUserInput, ExerciseActivityUncheckedCreateWithoutUserInput>
  }

  export type ExerciseActivityCreateManyUserInputEnvelope = {
    data: ExerciseActivityCreateManyUserInput | ExerciseActivityCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type NotificationCreateWithoutUserInput = {
    id?: string
    type: string
    title: string
    body: string
    href?: string | null
    readAt?: Date | string | null
    dedupeKey?: string | null
    createdAt?: Date | string
  }

  export type NotificationUncheckedCreateWithoutUserInput = {
    id?: string
    type: string
    title: string
    body: string
    href?: string | null
    readAt?: Date | string | null
    dedupeKey?: string | null
    createdAt?: Date | string
  }

  export type NotificationCreateOrConnectWithoutUserInput = {
    where: NotificationWhereUniqueInput
    create: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>
  }

  export type NotificationCreateManyUserInputEnvelope = {
    data: NotificationCreateManyUserInput | NotificationCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type EmailLogCreateWithoutUserInput = {
    id?: string
    type: string
    dedupeKey: string
    providerId?: string | null
    sentAt?: Date | string
  }

  export type EmailLogUncheckedCreateWithoutUserInput = {
    id?: string
    type: string
    dedupeKey: string
    providerId?: string | null
    sentAt?: Date | string
  }

  export type EmailLogCreateOrConnectWithoutUserInput = {
    where: EmailLogWhereUniqueInput
    create: XOR<EmailLogCreateWithoutUserInput, EmailLogUncheckedCreateWithoutUserInput>
  }

  export type EmailLogCreateManyUserInputEnvelope = {
    data: EmailLogCreateManyUserInput | EmailLogCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type UserPreferenceCreateWithoutUserInput = {
    id?: string
    weekStartDay?: number
    dayCount?: number
    theme?: string
    timezone?: string
    emailRecap?: boolean
    emailReminders?: boolean
    mealSlots?: string
    textSize?: string
    highContrast?: boolean
    reduceMotion?: boolean
    underlineLinks?: boolean
    strongFocus?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserPreferenceUncheckedCreateWithoutUserInput = {
    id?: string
    weekStartDay?: number
    dayCount?: number
    theme?: string
    timezone?: string
    emailRecap?: boolean
    emailReminders?: boolean
    mealSlots?: string
    textSize?: string
    highContrast?: boolean
    reduceMotion?: boolean
    underlineLinks?: boolean
    strongFocus?: boolean
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserPreferenceCreateOrConnectWithoutUserInput = {
    where: UserPreferenceWhereUniqueInput
    create: XOR<UserPreferenceCreateWithoutUserInput, UserPreferenceUncheckedCreateWithoutUserInput>
  }

  export type ProgressUpsertWithWhereUniqueWithoutUserInput = {
    where: ProgressWhereUniqueInput
    update: XOR<ProgressUpdateWithoutUserInput, ProgressUncheckedUpdateWithoutUserInput>
    create: XOR<ProgressCreateWithoutUserInput, ProgressUncheckedCreateWithoutUserInput>
  }

  export type ProgressUpdateWithWhereUniqueWithoutUserInput = {
    where: ProgressWhereUniqueInput
    data: XOR<ProgressUpdateWithoutUserInput, ProgressUncheckedUpdateWithoutUserInput>
  }

  export type ProgressUpdateManyWithWhereWithoutUserInput = {
    where: ProgressScalarWhereInput
    data: XOR<ProgressUpdateManyMutationInput, ProgressUncheckedUpdateManyWithoutUserInput>
  }

  export type ProgressScalarWhereInput = {
    AND?: ProgressScalarWhereInput | ProgressScalarWhereInput[]
    OR?: ProgressScalarWhereInput[]
    NOT?: ProgressScalarWhereInput | ProgressScalarWhereInput[]
    id?: StringFilter<"Progress"> | string
    userId?: StringFilter<"Progress"> | string
    date?: DateTimeFilter<"Progress"> | Date | string
    weight?: FloatNullableFilter<"Progress"> | number | null
    notes?: StringNullableFilter<"Progress"> | string | null
    createdAt?: DateTimeFilter<"Progress"> | Date | string
    caloriesConsumed?: IntNullableFilter<"Progress"> | number | null
  }

  export type MealEntryUpsertWithWhereUniqueWithoutUserInput = {
    where: MealEntryWhereUniqueInput
    update: XOR<MealEntryUpdateWithoutUserInput, MealEntryUncheckedUpdateWithoutUserInput>
    create: XOR<MealEntryCreateWithoutUserInput, MealEntryUncheckedCreateWithoutUserInput>
  }

  export type MealEntryUpdateWithWhereUniqueWithoutUserInput = {
    where: MealEntryWhereUniqueInput
    data: XOR<MealEntryUpdateWithoutUserInput, MealEntryUncheckedUpdateWithoutUserInput>
  }

  export type MealEntryUpdateManyWithWhereWithoutUserInput = {
    where: MealEntryScalarWhereInput
    data: XOR<MealEntryUpdateManyMutationInput, MealEntryUncheckedUpdateManyWithoutUserInput>
  }

  export type MealEntryScalarWhereInput = {
    AND?: MealEntryScalarWhereInput | MealEntryScalarWhereInput[]
    OR?: MealEntryScalarWhereInput[]
    NOT?: MealEntryScalarWhereInput | MealEntryScalarWhereInput[]
    id?: StringFilter<"MealEntry"> | string
    userId?: StringFilter<"MealEntry"> | string
    date?: StringFilter<"MealEntry"> | string
    timestamp?: DateTimeFilter<"MealEntry"> | Date | string
    slot?: StringFilter<"MealEntry"> | string
    title?: StringFilter<"MealEntry"> | string
    ingredients?: JsonFilter<"MealEntry">
    macros?: JsonFilter<"MealEntry">
    assumptions?: JsonNullableFilter<"MealEntry">
    visualUrl?: StringNullableFilter<"MealEntry"> | string | null
    visualMode?: StringFilter<"MealEntry"> | string
    chatNote?: StringNullableFilter<"MealEntry"> | string | null
    transcript?: JsonNullableFilter<"MealEntry">
    reviewedAt?: DateTimeNullableFilter<"MealEntry"> | Date | string | null
    completed?: BoolFilter<"MealEntry"> | boolean
    sourceEntryId?: StringNullableFilter<"MealEntry"> | string | null
    createdAt?: DateTimeFilter<"MealEntry"> | Date | string
    updatedAt?: DateTimeFilter<"MealEntry"> | Date | string
  }

  export type ExercisePlanUpsertWithWhereUniqueWithoutUserInput = {
    where: ExercisePlanWhereUniqueInput
    update: XOR<ExercisePlanUpdateWithoutUserInput, ExercisePlanUncheckedUpdateWithoutUserInput>
    create: XOR<ExercisePlanCreateWithoutUserInput, ExercisePlanUncheckedCreateWithoutUserInput>
  }

  export type ExercisePlanUpdateWithWhereUniqueWithoutUserInput = {
    where: ExercisePlanWhereUniqueInput
    data: XOR<ExercisePlanUpdateWithoutUserInput, ExercisePlanUncheckedUpdateWithoutUserInput>
  }

  export type ExercisePlanUpdateManyWithWhereWithoutUserInput = {
    where: ExercisePlanScalarWhereInput
    data: XOR<ExercisePlanUpdateManyMutationInput, ExercisePlanUncheckedUpdateManyWithoutUserInput>
  }

  export type ExercisePlanScalarWhereInput = {
    AND?: ExercisePlanScalarWhereInput | ExercisePlanScalarWhereInput[]
    OR?: ExercisePlanScalarWhereInput[]
    NOT?: ExercisePlanScalarWhereInput | ExercisePlanScalarWhereInput[]
    id?: StringFilter<"ExercisePlan"> | string
    userId?: StringFilter<"ExercisePlan"> | string
    name?: StringFilter<"ExercisePlan"> | string
    focus?: StringFilter<"ExercisePlan"> | string
    difficulty?: StringFilter<"ExercisePlan"> | string
    durationMinutes?: IntFilter<"ExercisePlan"> | number
    frequencyPerWeek?: IntFilter<"ExercisePlan"> | number
    description?: StringNullableFilter<"ExercisePlan"> | string | null
    isActive?: BoolFilter<"ExercisePlan"> | boolean
    completed?: BoolFilter<"ExercisePlan"> | boolean
    completedAt?: DateTimeNullableFilter<"ExercisePlan"> | Date | string | null
    createdAt?: DateTimeFilter<"ExercisePlan"> | Date | string
    updatedAt?: DateTimeFilter<"ExercisePlan"> | Date | string
  }

  export type ExerciseCompletionUpsertWithWhereUniqueWithoutUserInput = {
    where: ExerciseCompletionWhereUniqueInput
    update: XOR<ExerciseCompletionUpdateWithoutUserInput, ExerciseCompletionUncheckedUpdateWithoutUserInput>
    create: XOR<ExerciseCompletionCreateWithoutUserInput, ExerciseCompletionUncheckedCreateWithoutUserInput>
  }

  export type ExerciseCompletionUpdateWithWhereUniqueWithoutUserInput = {
    where: ExerciseCompletionWhereUniqueInput
    data: XOR<ExerciseCompletionUpdateWithoutUserInput, ExerciseCompletionUncheckedUpdateWithoutUserInput>
  }

  export type ExerciseCompletionUpdateManyWithWhereWithoutUserInput = {
    where: ExerciseCompletionScalarWhereInput
    data: XOR<ExerciseCompletionUpdateManyMutationInput, ExerciseCompletionUncheckedUpdateManyWithoutUserInput>
  }

  export type ExerciseCompletionScalarWhereInput = {
    AND?: ExerciseCompletionScalarWhereInput | ExerciseCompletionScalarWhereInput[]
    OR?: ExerciseCompletionScalarWhereInput[]
    NOT?: ExerciseCompletionScalarWhereInput | ExerciseCompletionScalarWhereInput[]
    id?: StringFilter<"ExerciseCompletion"> | string
    userId?: StringFilter<"ExerciseCompletion"> | string
    planItemId?: StringFilter<"ExerciseCompletion"> | string
    date?: StringFilter<"ExerciseCompletion"> | string
    completedAt?: DateTimeFilter<"ExerciseCompletion"> | Date | string
  }

  export type ExerciseActivityUpsertWithWhereUniqueWithoutUserInput = {
    where: ExerciseActivityWhereUniqueInput
    update: XOR<ExerciseActivityUpdateWithoutUserInput, ExerciseActivityUncheckedUpdateWithoutUserInput>
    create: XOR<ExerciseActivityCreateWithoutUserInput, ExerciseActivityUncheckedCreateWithoutUserInput>
  }

  export type ExerciseActivityUpdateWithWhereUniqueWithoutUserInput = {
    where: ExerciseActivityWhereUniqueInput
    data: XOR<ExerciseActivityUpdateWithoutUserInput, ExerciseActivityUncheckedUpdateWithoutUserInput>
  }

  export type ExerciseActivityUpdateManyWithWhereWithoutUserInput = {
    where: ExerciseActivityScalarWhereInput
    data: XOR<ExerciseActivityUpdateManyMutationInput, ExerciseActivityUncheckedUpdateManyWithoutUserInput>
  }

  export type ExerciseActivityScalarWhereInput = {
    AND?: ExerciseActivityScalarWhereInput | ExerciseActivityScalarWhereInput[]
    OR?: ExerciseActivityScalarWhereInput[]
    NOT?: ExerciseActivityScalarWhereInput | ExerciseActivityScalarWhereInput[]
    id?: StringFilter<"ExerciseActivity"> | string
    userId?: StringFilter<"ExerciseActivity"> | string
    date?: StringFilter<"ExerciseActivity"> | string
    title?: StringFilter<"ExerciseActivity"> | string
    durationMinutes?: IntFilter<"ExerciseActivity"> | number
    intensity?: StringNullableFilter<"ExerciseActivity"> | string | null
    replacesPlan?: BoolFilter<"ExerciseActivity"> | boolean
    visualDataUrl?: StringNullableFilter<"ExerciseActivity"> | string | null
    createdAt?: DateTimeFilter<"ExerciseActivity"> | Date | string
    updatedAt?: DateTimeFilter<"ExerciseActivity"> | Date | string
  }

  export type NotificationUpsertWithWhereUniqueWithoutUserInput = {
    where: NotificationWhereUniqueInput
    update: XOR<NotificationUpdateWithoutUserInput, NotificationUncheckedUpdateWithoutUserInput>
    create: XOR<NotificationCreateWithoutUserInput, NotificationUncheckedCreateWithoutUserInput>
  }

  export type NotificationUpdateWithWhereUniqueWithoutUserInput = {
    where: NotificationWhereUniqueInput
    data: XOR<NotificationUpdateWithoutUserInput, NotificationUncheckedUpdateWithoutUserInput>
  }

  export type NotificationUpdateManyWithWhereWithoutUserInput = {
    where: NotificationScalarWhereInput
    data: XOR<NotificationUpdateManyMutationInput, NotificationUncheckedUpdateManyWithoutUserInput>
  }

  export type NotificationScalarWhereInput = {
    AND?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
    OR?: NotificationScalarWhereInput[]
    NOT?: NotificationScalarWhereInput | NotificationScalarWhereInput[]
    id?: StringFilter<"Notification"> | string
    userId?: StringFilter<"Notification"> | string
    type?: StringFilter<"Notification"> | string
    title?: StringFilter<"Notification"> | string
    body?: StringFilter<"Notification"> | string
    href?: StringNullableFilter<"Notification"> | string | null
    readAt?: DateTimeNullableFilter<"Notification"> | Date | string | null
    dedupeKey?: StringNullableFilter<"Notification"> | string | null
    createdAt?: DateTimeFilter<"Notification"> | Date | string
  }

  export type EmailLogUpsertWithWhereUniqueWithoutUserInput = {
    where: EmailLogWhereUniqueInput
    update: XOR<EmailLogUpdateWithoutUserInput, EmailLogUncheckedUpdateWithoutUserInput>
    create: XOR<EmailLogCreateWithoutUserInput, EmailLogUncheckedCreateWithoutUserInput>
  }

  export type EmailLogUpdateWithWhereUniqueWithoutUserInput = {
    where: EmailLogWhereUniqueInput
    data: XOR<EmailLogUpdateWithoutUserInput, EmailLogUncheckedUpdateWithoutUserInput>
  }

  export type EmailLogUpdateManyWithWhereWithoutUserInput = {
    where: EmailLogScalarWhereInput
    data: XOR<EmailLogUpdateManyMutationInput, EmailLogUncheckedUpdateManyWithoutUserInput>
  }

  export type EmailLogScalarWhereInput = {
    AND?: EmailLogScalarWhereInput | EmailLogScalarWhereInput[]
    OR?: EmailLogScalarWhereInput[]
    NOT?: EmailLogScalarWhereInput | EmailLogScalarWhereInput[]
    id?: StringFilter<"EmailLog"> | string
    userId?: StringFilter<"EmailLog"> | string
    type?: StringFilter<"EmailLog"> | string
    dedupeKey?: StringFilter<"EmailLog"> | string
    providerId?: StringNullableFilter<"EmailLog"> | string | null
    sentAt?: DateTimeFilter<"EmailLog"> | Date | string
  }

  export type UserPreferenceUpsertWithoutUserInput = {
    update: XOR<UserPreferenceUpdateWithoutUserInput, UserPreferenceUncheckedUpdateWithoutUserInput>
    create: XOR<UserPreferenceCreateWithoutUserInput, UserPreferenceUncheckedCreateWithoutUserInput>
    where?: UserPreferenceWhereInput
  }

  export type UserPreferenceUpdateToOneWithWhereWithoutUserInput = {
    where?: UserPreferenceWhereInput
    data: XOR<UserPreferenceUpdateWithoutUserInput, UserPreferenceUncheckedUpdateWithoutUserInput>
  }

  export type UserPreferenceUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    weekStartDay?: IntFieldUpdateOperationsInput | number
    dayCount?: IntFieldUpdateOperationsInput | number
    theme?: StringFieldUpdateOperationsInput | string
    timezone?: StringFieldUpdateOperationsInput | string
    emailRecap?: BoolFieldUpdateOperationsInput | boolean
    emailReminders?: BoolFieldUpdateOperationsInput | boolean
    mealSlots?: StringFieldUpdateOperationsInput | string
    textSize?: StringFieldUpdateOperationsInput | string
    highContrast?: BoolFieldUpdateOperationsInput | boolean
    reduceMotion?: BoolFieldUpdateOperationsInput | boolean
    underlineLinks?: BoolFieldUpdateOperationsInput | boolean
    strongFocus?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserPreferenceUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    weekStartDay?: IntFieldUpdateOperationsInput | number
    dayCount?: IntFieldUpdateOperationsInput | number
    theme?: StringFieldUpdateOperationsInput | string
    timezone?: StringFieldUpdateOperationsInput | string
    emailRecap?: BoolFieldUpdateOperationsInput | boolean
    emailReminders?: BoolFieldUpdateOperationsInput | boolean
    mealSlots?: StringFieldUpdateOperationsInput | string
    textSize?: StringFieldUpdateOperationsInput | string
    highContrast?: BoolFieldUpdateOperationsInput | boolean
    reduceMotion?: BoolFieldUpdateOperationsInput | boolean
    underlineLinks?: BoolFieldUpdateOperationsInput | boolean
    strongFocus?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserCreateWithoutExercisePlansInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput
  }

  export type UserUncheckedCreateWithoutExercisePlansInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressUncheckedCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryUncheckedCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionUncheckedCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogUncheckedCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput
  }

  export type UserCreateOrConnectWithoutExercisePlansInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutExercisePlansInput, UserUncheckedCreateWithoutExercisePlansInput>
  }

  export type ExercisePlanItemCreateWithoutPlanInput = {
    id?: string
    dayOfWeek: number
    order?: number
    name: string
    exerciseId?: string | null
    category?: string
    muscleGroup?: string | null
    sets?: number | null
    reps?: number | null
    durationMinutes?: number | null
    calories?: number | null
    notes?: string | null
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    completions?: ExerciseCompletionCreateNestedManyWithoutPlanItemInput
  }

  export type ExercisePlanItemUncheckedCreateWithoutPlanInput = {
    id?: string
    dayOfWeek: number
    order?: number
    name: string
    exerciseId?: string | null
    category?: string
    muscleGroup?: string | null
    sets?: number | null
    reps?: number | null
    durationMinutes?: number | null
    calories?: number | null
    notes?: string | null
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    completions?: ExerciseCompletionUncheckedCreateNestedManyWithoutPlanItemInput
  }

  export type ExercisePlanItemCreateOrConnectWithoutPlanInput = {
    where: ExercisePlanItemWhereUniqueInput
    create: XOR<ExercisePlanItemCreateWithoutPlanInput, ExercisePlanItemUncheckedCreateWithoutPlanInput>
  }

  export type ExercisePlanItemCreateManyPlanInputEnvelope = {
    data: ExercisePlanItemCreateManyPlanInput | ExercisePlanItemCreateManyPlanInput[]
    skipDuplicates?: boolean
  }

  export type UserUpsertWithoutExercisePlansInput = {
    update: XOR<UserUpdateWithoutExercisePlansInput, UserUncheckedUpdateWithoutExercisePlansInput>
    create: XOR<UserCreateWithoutExercisePlansInput, UserUncheckedCreateWithoutExercisePlansInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutExercisePlansInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutExercisePlansInput, UserUncheckedUpdateWithoutExercisePlansInput>
  }

  export type UserUpdateWithoutExercisePlansInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutExercisePlansInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUncheckedUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUncheckedUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUncheckedUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUncheckedUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput
  }

  export type ExercisePlanItemUpsertWithWhereUniqueWithoutPlanInput = {
    where: ExercisePlanItemWhereUniqueInput
    update: XOR<ExercisePlanItemUpdateWithoutPlanInput, ExercisePlanItemUncheckedUpdateWithoutPlanInput>
    create: XOR<ExercisePlanItemCreateWithoutPlanInput, ExercisePlanItemUncheckedCreateWithoutPlanInput>
  }

  export type ExercisePlanItemUpdateWithWhereUniqueWithoutPlanInput = {
    where: ExercisePlanItemWhereUniqueInput
    data: XOR<ExercisePlanItemUpdateWithoutPlanInput, ExercisePlanItemUncheckedUpdateWithoutPlanInput>
  }

  export type ExercisePlanItemUpdateManyWithWhereWithoutPlanInput = {
    where: ExercisePlanItemScalarWhereInput
    data: XOR<ExercisePlanItemUpdateManyMutationInput, ExercisePlanItemUncheckedUpdateManyWithoutPlanInput>
  }

  export type ExercisePlanItemScalarWhereInput = {
    AND?: ExercisePlanItemScalarWhereInput | ExercisePlanItemScalarWhereInput[]
    OR?: ExercisePlanItemScalarWhereInput[]
    NOT?: ExercisePlanItemScalarWhereInput | ExercisePlanItemScalarWhereInput[]
    id?: StringFilter<"ExercisePlanItem"> | string
    planId?: StringFilter<"ExercisePlanItem"> | string
    dayOfWeek?: IntFilter<"ExercisePlanItem"> | number
    order?: IntFilter<"ExercisePlanItem"> | number
    name?: StringFilter<"ExercisePlanItem"> | string
    exerciseId?: StringNullableFilter<"ExercisePlanItem"> | string | null
    category?: StringFilter<"ExercisePlanItem"> | string
    muscleGroup?: StringNullableFilter<"ExercisePlanItem"> | string | null
    sets?: IntNullableFilter<"ExercisePlanItem"> | number | null
    reps?: IntNullableFilter<"ExercisePlanItem"> | number | null
    durationMinutes?: IntNullableFilter<"ExercisePlanItem"> | number | null
    calories?: IntNullableFilter<"ExercisePlanItem"> | number | null
    notes?: StringNullableFilter<"ExercisePlanItem"> | string | null
    completed?: BoolFilter<"ExercisePlanItem"> | boolean
    completedAt?: DateTimeNullableFilter<"ExercisePlanItem"> | Date | string | null
    createdAt?: DateTimeFilter<"ExercisePlanItem"> | Date | string
    updatedAt?: DateTimeFilter<"ExercisePlanItem"> | Date | string
  }

  export type ExercisePlanCreateWithoutItemsInput = {
    id?: string
    name: string
    focus: string
    difficulty: string
    durationMinutes: number
    frequencyPerWeek: number
    description?: string | null
    isActive?: boolean
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutExercisePlansInput
  }

  export type ExercisePlanUncheckedCreateWithoutItemsInput = {
    id?: string
    userId: string
    name: string
    focus: string
    difficulty: string
    durationMinutes: number
    frequencyPerWeek: number
    description?: string | null
    isActive?: boolean
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExercisePlanCreateOrConnectWithoutItemsInput = {
    where: ExercisePlanWhereUniqueInput
    create: XOR<ExercisePlanCreateWithoutItemsInput, ExercisePlanUncheckedCreateWithoutItemsInput>
  }

  export type ExerciseCompletionCreateWithoutPlanItemInput = {
    id?: string
    date: string
    completedAt?: Date | string
    user: UserCreateNestedOneWithoutExerciseCompletionsInput
  }

  export type ExerciseCompletionUncheckedCreateWithoutPlanItemInput = {
    id?: string
    userId: string
    date: string
    completedAt?: Date | string
  }

  export type ExerciseCompletionCreateOrConnectWithoutPlanItemInput = {
    where: ExerciseCompletionWhereUniqueInput
    create: XOR<ExerciseCompletionCreateWithoutPlanItemInput, ExerciseCompletionUncheckedCreateWithoutPlanItemInput>
  }

  export type ExerciseCompletionCreateManyPlanItemInputEnvelope = {
    data: ExerciseCompletionCreateManyPlanItemInput | ExerciseCompletionCreateManyPlanItemInput[]
    skipDuplicates?: boolean
  }

  export type ExercisePlanUpsertWithoutItemsInput = {
    update: XOR<ExercisePlanUpdateWithoutItemsInput, ExercisePlanUncheckedUpdateWithoutItemsInput>
    create: XOR<ExercisePlanCreateWithoutItemsInput, ExercisePlanUncheckedCreateWithoutItemsInput>
    where?: ExercisePlanWhereInput
  }

  export type ExercisePlanUpdateToOneWithWhereWithoutItemsInput = {
    where?: ExercisePlanWhereInput
    data: XOR<ExercisePlanUpdateWithoutItemsInput, ExercisePlanUncheckedUpdateWithoutItemsInput>
  }

  export type ExercisePlanUpdateWithoutItemsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    focus?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    frequencyPerWeek?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutExercisePlansNestedInput
  }

  export type ExercisePlanUncheckedUpdateWithoutItemsInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    focus?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    frequencyPerWeek?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseCompletionUpsertWithWhereUniqueWithoutPlanItemInput = {
    where: ExerciseCompletionWhereUniqueInput
    update: XOR<ExerciseCompletionUpdateWithoutPlanItemInput, ExerciseCompletionUncheckedUpdateWithoutPlanItemInput>
    create: XOR<ExerciseCompletionCreateWithoutPlanItemInput, ExerciseCompletionUncheckedCreateWithoutPlanItemInput>
  }

  export type ExerciseCompletionUpdateWithWhereUniqueWithoutPlanItemInput = {
    where: ExerciseCompletionWhereUniqueInput
    data: XOR<ExerciseCompletionUpdateWithoutPlanItemInput, ExerciseCompletionUncheckedUpdateWithoutPlanItemInput>
  }

  export type ExerciseCompletionUpdateManyWithWhereWithoutPlanItemInput = {
    where: ExerciseCompletionScalarWhereInput
    data: XOR<ExerciseCompletionUpdateManyMutationInput, ExerciseCompletionUncheckedUpdateManyWithoutPlanItemInput>
  }

  export type UserCreateWithoutExerciseCompletionsInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput
  }

  export type UserUncheckedCreateWithoutExerciseCompletionsInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressUncheckedCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryUncheckedCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanUncheckedCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogUncheckedCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput
  }

  export type UserCreateOrConnectWithoutExerciseCompletionsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutExerciseCompletionsInput, UserUncheckedCreateWithoutExerciseCompletionsInput>
  }

  export type ExercisePlanItemCreateWithoutCompletionsInput = {
    id?: string
    dayOfWeek: number
    order?: number
    name: string
    exerciseId?: string | null
    category?: string
    muscleGroup?: string | null
    sets?: number | null
    reps?: number | null
    durationMinutes?: number | null
    calories?: number | null
    notes?: string | null
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    plan: ExercisePlanCreateNestedOneWithoutItemsInput
  }

  export type ExercisePlanItemUncheckedCreateWithoutCompletionsInput = {
    id?: string
    planId: string
    dayOfWeek: number
    order?: number
    name: string
    exerciseId?: string | null
    category?: string
    muscleGroup?: string | null
    sets?: number | null
    reps?: number | null
    durationMinutes?: number | null
    calories?: number | null
    notes?: string | null
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExercisePlanItemCreateOrConnectWithoutCompletionsInput = {
    where: ExercisePlanItemWhereUniqueInput
    create: XOR<ExercisePlanItemCreateWithoutCompletionsInput, ExercisePlanItemUncheckedCreateWithoutCompletionsInput>
  }

  export type UserUpsertWithoutExerciseCompletionsInput = {
    update: XOR<UserUpdateWithoutExerciseCompletionsInput, UserUncheckedUpdateWithoutExerciseCompletionsInput>
    create: XOR<UserCreateWithoutExerciseCompletionsInput, UserUncheckedCreateWithoutExerciseCompletionsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutExerciseCompletionsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutExerciseCompletionsInput, UserUncheckedUpdateWithoutExerciseCompletionsInput>
  }

  export type UserUpdateWithoutExerciseCompletionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutExerciseCompletionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUncheckedUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUncheckedUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUncheckedUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUncheckedUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput
  }

  export type ExercisePlanItemUpsertWithoutCompletionsInput = {
    update: XOR<ExercisePlanItemUpdateWithoutCompletionsInput, ExercisePlanItemUncheckedUpdateWithoutCompletionsInput>
    create: XOR<ExercisePlanItemCreateWithoutCompletionsInput, ExercisePlanItemUncheckedCreateWithoutCompletionsInput>
    where?: ExercisePlanItemWhereInput
  }

  export type ExercisePlanItemUpdateToOneWithWhereWithoutCompletionsInput = {
    where?: ExercisePlanItemWhereInput
    data: XOR<ExercisePlanItemUpdateWithoutCompletionsInput, ExercisePlanItemUncheckedUpdateWithoutCompletionsInput>
  }

  export type ExercisePlanItemUpdateWithoutCompletionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    dayOfWeek?: IntFieldUpdateOperationsInput | number
    order?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    exerciseId?: NullableStringFieldUpdateOperationsInput | string | null
    category?: StringFieldUpdateOperationsInput | string
    muscleGroup?: NullableStringFieldUpdateOperationsInput | string | null
    sets?: NullableIntFieldUpdateOperationsInput | number | null
    reps?: NullableIntFieldUpdateOperationsInput | number | null
    durationMinutes?: NullableIntFieldUpdateOperationsInput | number | null
    calories?: NullableIntFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    plan?: ExercisePlanUpdateOneRequiredWithoutItemsNestedInput
  }

  export type ExercisePlanItemUncheckedUpdateWithoutCompletionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    planId?: StringFieldUpdateOperationsInput | string
    dayOfWeek?: IntFieldUpdateOperationsInput | number
    order?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    exerciseId?: NullableStringFieldUpdateOperationsInput | string | null
    category?: StringFieldUpdateOperationsInput | string
    muscleGroup?: NullableStringFieldUpdateOperationsInput | string | null
    sets?: NullableIntFieldUpdateOperationsInput | number | null
    reps?: NullableIntFieldUpdateOperationsInput | number | null
    durationMinutes?: NullableIntFieldUpdateOperationsInput | number | null
    calories?: NullableIntFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserCreateWithoutExerciseActivitiesInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput
  }

  export type UserUncheckedCreateWithoutExerciseActivitiesInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressUncheckedCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryUncheckedCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanUncheckedCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogUncheckedCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput
  }

  export type UserCreateOrConnectWithoutExerciseActivitiesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutExerciseActivitiesInput, UserUncheckedCreateWithoutExerciseActivitiesInput>
  }

  export type UserUpsertWithoutExerciseActivitiesInput = {
    update: XOR<UserUpdateWithoutExerciseActivitiesInput, UserUncheckedUpdateWithoutExerciseActivitiesInput>
    create: XOR<UserCreateWithoutExerciseActivitiesInput, UserUncheckedCreateWithoutExerciseActivitiesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutExerciseActivitiesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutExerciseActivitiesInput, UserUncheckedUpdateWithoutExerciseActivitiesInput>
  }

  export type UserUpdateWithoutExerciseActivitiesInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutExerciseActivitiesInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUncheckedUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUncheckedUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUncheckedUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUncheckedUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput
  }

  export type UserCreateWithoutMealEntriesInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput
  }

  export type UserUncheckedCreateWithoutMealEntriesInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressUncheckedCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanUncheckedCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionUncheckedCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogUncheckedCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput
  }

  export type UserCreateOrConnectWithoutMealEntriesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutMealEntriesInput, UserUncheckedCreateWithoutMealEntriesInput>
  }

  export type UserUpsertWithoutMealEntriesInput = {
    update: XOR<UserUpdateWithoutMealEntriesInput, UserUncheckedUpdateWithoutMealEntriesInput>
    create: XOR<UserCreateWithoutMealEntriesInput, UserUncheckedCreateWithoutMealEntriesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutMealEntriesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutMealEntriesInput, UserUncheckedUpdateWithoutMealEntriesInput>
  }

  export type UserUpdateWithoutMealEntriesInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutMealEntriesInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUncheckedUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUncheckedUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUncheckedUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUncheckedUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput
  }

  export type UserCreateWithoutPreferencesInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutPreferencesInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressUncheckedCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryUncheckedCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanUncheckedCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionUncheckedCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutPreferencesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutPreferencesInput, UserUncheckedCreateWithoutPreferencesInput>
  }

  export type UserUpsertWithoutPreferencesInput = {
    update: XOR<UserUpdateWithoutPreferencesInput, UserUncheckedUpdateWithoutPreferencesInput>
    create: XOR<UserCreateWithoutPreferencesInput, UserUncheckedCreateWithoutPreferencesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutPreferencesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutPreferencesInput, UserUncheckedUpdateWithoutPreferencesInput>
  }

  export type UserUpdateWithoutPreferencesInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutPreferencesInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUncheckedUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUncheckedUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUncheckedUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUncheckedUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutProgressInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    mealEntries?: MealEntryCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput
  }

  export type UserUncheckedCreateWithoutProgressInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    mealEntries?: MealEntryUncheckedCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanUncheckedCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionUncheckedCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogUncheckedCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput
  }

  export type UserCreateOrConnectWithoutProgressInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutProgressInput, UserUncheckedCreateWithoutProgressInput>
  }

  export type UserUpsertWithoutProgressInput = {
    update: XOR<UserUpdateWithoutProgressInput, UserUncheckedUpdateWithoutProgressInput>
    create: XOR<UserCreateWithoutProgressInput, UserUncheckedCreateWithoutProgressInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutProgressInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutProgressInput, UserUncheckedUpdateWithoutProgressInput>
  }

  export type UserUpdateWithoutProgressInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    mealEntries?: MealEntryUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutProgressInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    mealEntries?: MealEntryUncheckedUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUncheckedUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUncheckedUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUncheckedUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput
  }

  export type UserCreateWithoutNotificationsInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput
  }

  export type UserUncheckedCreateWithoutNotificationsInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressUncheckedCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryUncheckedCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanUncheckedCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionUncheckedCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityUncheckedCreateNestedManyWithoutUserInput
    emailLogs?: EmailLogUncheckedCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput
  }

  export type UserCreateOrConnectWithoutNotificationsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
  }

  export type UserUpsertWithoutNotificationsInput = {
    update: XOR<UserUpdateWithoutNotificationsInput, UserUncheckedUpdateWithoutNotificationsInput>
    create: XOR<UserCreateWithoutNotificationsInput, UserUncheckedCreateWithoutNotificationsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutNotificationsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutNotificationsInput, UserUncheckedUpdateWithoutNotificationsInput>
  }

  export type UserUpdateWithoutNotificationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutNotificationsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUncheckedUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUncheckedUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUncheckedUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUncheckedUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUncheckedUpdateManyWithoutUserNestedInput
    emailLogs?: EmailLogUncheckedUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput
  }

  export type UserCreateWithoutEmailLogsInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityCreateNestedManyWithoutUserInput
    notifications?: NotificationCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceCreateNestedOneWithoutUserInput
  }

  export type UserUncheckedCreateWithoutEmailLogsInput = {
    id?: string
    clerkId: string
    email: string
    name?: string | null
    role?: string
    age?: number | null
    weight?: number | null
    goals?: string | null
    sex?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    activityLevel?: string | null
    height?: number | null
    diet_preference?: string | null
    targetCalories?: number | null
    targetProtein?: number | null
    targetCarbs?: number | null
    targetFat?: number | null
    progress?: ProgressUncheckedCreateNestedManyWithoutUserInput
    mealEntries?: MealEntryUncheckedCreateNestedManyWithoutUserInput
    exercisePlans?: ExercisePlanUncheckedCreateNestedManyWithoutUserInput
    exerciseCompletions?: ExerciseCompletionUncheckedCreateNestedManyWithoutUserInput
    exerciseActivities?: ExerciseActivityUncheckedCreateNestedManyWithoutUserInput
    notifications?: NotificationUncheckedCreateNestedManyWithoutUserInput
    preferences?: UserPreferenceUncheckedCreateNestedOneWithoutUserInput
  }

  export type UserCreateOrConnectWithoutEmailLogsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutEmailLogsInput, UserUncheckedCreateWithoutEmailLogsInput>
  }

  export type UserUpsertWithoutEmailLogsInput = {
    update: XOR<UserUpdateWithoutEmailLogsInput, UserUncheckedUpdateWithoutEmailLogsInput>
    create: XOR<UserCreateWithoutEmailLogsInput, UserUncheckedCreateWithoutEmailLogsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutEmailLogsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutEmailLogsInput, UserUncheckedUpdateWithoutEmailLogsInput>
  }

  export type UserUpdateWithoutEmailLogsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUpdateManyWithoutUserNestedInput
    notifications?: NotificationUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUpdateOneWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutEmailLogsInput = {
    id?: StringFieldUpdateOperationsInput | string
    clerkId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    name?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    age?: NullableIntFieldUpdateOperationsInput | number | null
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    goals?: NullableStringFieldUpdateOperationsInput | string | null
    sex?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    activityLevel?: NullableStringFieldUpdateOperationsInput | string | null
    height?: NullableFloatFieldUpdateOperationsInput | number | null
    diet_preference?: NullableStringFieldUpdateOperationsInput | string | null
    targetCalories?: NullableIntFieldUpdateOperationsInput | number | null
    targetProtein?: NullableIntFieldUpdateOperationsInput | number | null
    targetCarbs?: NullableIntFieldUpdateOperationsInput | number | null
    targetFat?: NullableIntFieldUpdateOperationsInput | number | null
    progress?: ProgressUncheckedUpdateManyWithoutUserNestedInput
    mealEntries?: MealEntryUncheckedUpdateManyWithoutUserNestedInput
    exercisePlans?: ExercisePlanUncheckedUpdateManyWithoutUserNestedInput
    exerciseCompletions?: ExerciseCompletionUncheckedUpdateManyWithoutUserNestedInput
    exerciseActivities?: ExerciseActivityUncheckedUpdateManyWithoutUserNestedInput
    notifications?: NotificationUncheckedUpdateManyWithoutUserNestedInput
    preferences?: UserPreferenceUncheckedUpdateOneWithoutUserNestedInput
  }

  export type ProgressCreateManyUserInput = {
    id?: string
    date: Date | string
    weight?: number | null
    notes?: string | null
    createdAt?: Date | string
    caloriesConsumed?: number | null
  }

  export type MealEntryCreateManyUserInput = {
    id?: string
    date: string
    timestamp?: Date | string
    slot: string
    title: string
    ingredients: JsonNullValueInput | InputJsonValue
    macros: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: string | null
    visualMode?: string
    chatNote?: string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: Date | string | null
    completed?: boolean
    sourceEntryId?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExercisePlanCreateManyUserInput = {
    id?: string
    name: string
    focus: string
    difficulty: string
    durationMinutes: number
    frequencyPerWeek: number
    description?: string | null
    isActive?: boolean
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExerciseCompletionCreateManyUserInput = {
    id?: string
    planItemId: string
    date: string
    completedAt?: Date | string
  }

  export type ExerciseActivityCreateManyUserInput = {
    id?: string
    date: string
    title: string
    durationMinutes: number
    intensity?: string | null
    replacesPlan?: boolean
    visualDataUrl?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type NotificationCreateManyUserInput = {
    id?: string
    type: string
    title: string
    body: string
    href?: string | null
    readAt?: Date | string | null
    dedupeKey?: string | null
    createdAt?: Date | string
  }

  export type EmailLogCreateManyUserInput = {
    id?: string
    type: string
    dedupeKey: string
    providerId?: string | null
    sentAt?: Date | string
  }

  export type ProgressUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: DateTimeFieldUpdateOperationsInput | Date | string
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    caloriesConsumed?: NullableIntFieldUpdateOperationsInput | number | null
  }

  export type ProgressUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: DateTimeFieldUpdateOperationsInput | Date | string
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    caloriesConsumed?: NullableIntFieldUpdateOperationsInput | number | null
  }

  export type ProgressUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: DateTimeFieldUpdateOperationsInput | Date | string
    weight?: NullableFloatFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    caloriesConsumed?: NullableIntFieldUpdateOperationsInput | number | null
  }

  export type MealEntryUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    slot?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    ingredients?: JsonNullValueInput | InputJsonValue
    macros?: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: NullableStringFieldUpdateOperationsInput | string | null
    visualMode?: StringFieldUpdateOperationsInput | string
    chatNote?: NullableStringFieldUpdateOperationsInput | string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    sourceEntryId?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MealEntryUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    slot?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    ingredients?: JsonNullValueInput | InputJsonValue
    macros?: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: NullableStringFieldUpdateOperationsInput | string | null
    visualMode?: StringFieldUpdateOperationsInput | string
    chatNote?: NullableStringFieldUpdateOperationsInput | string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    sourceEntryId?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MealEntryUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    slot?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    ingredients?: JsonNullValueInput | InputJsonValue
    macros?: JsonNullValueInput | InputJsonValue
    assumptions?: NullableJsonNullValueInput | InputJsonValue
    visualUrl?: NullableStringFieldUpdateOperationsInput | string | null
    visualMode?: StringFieldUpdateOperationsInput | string
    chatNote?: NullableStringFieldUpdateOperationsInput | string | null
    transcript?: NullableJsonNullValueInput | InputJsonValue
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    sourceEntryId?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExercisePlanUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    focus?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    frequencyPerWeek?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    items?: ExercisePlanItemUpdateManyWithoutPlanNestedInput
  }

  export type ExercisePlanUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    focus?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    frequencyPerWeek?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    items?: ExercisePlanItemUncheckedUpdateManyWithoutPlanNestedInput
  }

  export type ExercisePlanUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    focus?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    frequencyPerWeek?: IntFieldUpdateOperationsInput | number
    description?: NullableStringFieldUpdateOperationsInput | string | null
    isActive?: BoolFieldUpdateOperationsInput | boolean
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseCompletionUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    planItem?: ExercisePlanItemUpdateOneRequiredWithoutCompletionsNestedInput
  }

  export type ExerciseCompletionUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    planItemId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseCompletionUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    planItemId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseActivityUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    intensity?: NullableStringFieldUpdateOperationsInput | string | null
    replacesPlan?: BoolFieldUpdateOperationsInput | boolean
    visualDataUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseActivityUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    intensity?: NullableStringFieldUpdateOperationsInput | string | null
    replacesPlan?: BoolFieldUpdateOperationsInput | boolean
    visualDataUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseActivityUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    durationMinutes?: IntFieldUpdateOperationsInput | number
    intensity?: NullableStringFieldUpdateOperationsInput | string | null
    replacesPlan?: BoolFieldUpdateOperationsInput | boolean
    visualDataUrl?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    href?: NullableStringFieldUpdateOperationsInput | string | null
    readAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    dedupeKey?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    href?: NullableStringFieldUpdateOperationsInput | string | null
    readAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    dedupeKey?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type NotificationUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    href?: NullableStringFieldUpdateOperationsInput | string | null
    readAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    dedupeKey?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailLogUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    dedupeKey?: StringFieldUpdateOperationsInput | string
    providerId?: NullableStringFieldUpdateOperationsInput | string | null
    sentAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailLogUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    dedupeKey?: StringFieldUpdateOperationsInput | string
    providerId?: NullableStringFieldUpdateOperationsInput | string | null
    sentAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailLogUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    dedupeKey?: StringFieldUpdateOperationsInput | string
    providerId?: NullableStringFieldUpdateOperationsInput | string | null
    sentAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExercisePlanItemCreateManyPlanInput = {
    id?: string
    dayOfWeek: number
    order?: number
    name: string
    exerciseId?: string | null
    category?: string
    muscleGroup?: string | null
    sets?: number | null
    reps?: number | null
    durationMinutes?: number | null
    calories?: number | null
    notes?: string | null
    completed?: boolean
    completedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ExercisePlanItemUpdateWithoutPlanInput = {
    id?: StringFieldUpdateOperationsInput | string
    dayOfWeek?: IntFieldUpdateOperationsInput | number
    order?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    exerciseId?: NullableStringFieldUpdateOperationsInput | string | null
    category?: StringFieldUpdateOperationsInput | string
    muscleGroup?: NullableStringFieldUpdateOperationsInput | string | null
    sets?: NullableIntFieldUpdateOperationsInput | number | null
    reps?: NullableIntFieldUpdateOperationsInput | number | null
    durationMinutes?: NullableIntFieldUpdateOperationsInput | number | null
    calories?: NullableIntFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    completions?: ExerciseCompletionUpdateManyWithoutPlanItemNestedInput
  }

  export type ExercisePlanItemUncheckedUpdateWithoutPlanInput = {
    id?: StringFieldUpdateOperationsInput | string
    dayOfWeek?: IntFieldUpdateOperationsInput | number
    order?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    exerciseId?: NullableStringFieldUpdateOperationsInput | string | null
    category?: StringFieldUpdateOperationsInput | string
    muscleGroup?: NullableStringFieldUpdateOperationsInput | string | null
    sets?: NullableIntFieldUpdateOperationsInput | number | null
    reps?: NullableIntFieldUpdateOperationsInput | number | null
    durationMinutes?: NullableIntFieldUpdateOperationsInput | number | null
    calories?: NullableIntFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    completions?: ExerciseCompletionUncheckedUpdateManyWithoutPlanItemNestedInput
  }

  export type ExercisePlanItemUncheckedUpdateManyWithoutPlanInput = {
    id?: StringFieldUpdateOperationsInput | string
    dayOfWeek?: IntFieldUpdateOperationsInput | number
    order?: IntFieldUpdateOperationsInput | number
    name?: StringFieldUpdateOperationsInput | string
    exerciseId?: NullableStringFieldUpdateOperationsInput | string | null
    category?: StringFieldUpdateOperationsInput | string
    muscleGroup?: NullableStringFieldUpdateOperationsInput | string | null
    sets?: NullableIntFieldUpdateOperationsInput | number | null
    reps?: NullableIntFieldUpdateOperationsInput | number | null
    durationMinutes?: NullableIntFieldUpdateOperationsInput | number | null
    calories?: NullableIntFieldUpdateOperationsInput | number | null
    notes?: NullableStringFieldUpdateOperationsInput | string | null
    completed?: BoolFieldUpdateOperationsInput | boolean
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseCompletionCreateManyPlanItemInput = {
    id?: string
    userId: string
    date: string
    completedAt?: Date | string
  }

  export type ExerciseCompletionUpdateWithoutPlanItemInput = {
    id?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutExerciseCompletionsNestedInput
  }

  export type ExerciseCompletionUncheckedUpdateWithoutPlanItemInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ExerciseCompletionUncheckedUpdateManyWithoutPlanItemInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    date?: StringFieldUpdateOperationsInput | string
    completedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}