"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name4 in all)
      __defProp(target, name4, { get: all[name4], enumerable: true });
  };

  // node_modules/zod/v3/external.js
  var external_exports = {};
  __export(external_exports, {
    BRAND: () => BRAND,
    DIRTY: () => DIRTY,
    EMPTY_PATH: () => EMPTY_PATH,
    INVALID: () => INVALID,
    NEVER: () => NEVER,
    OK: () => OK,
    ParseStatus: () => ParseStatus,
    Schema: () => ZodType,
    ZodAny: () => ZodAny,
    ZodArray: () => ZodArray,
    ZodBigInt: () => ZodBigInt,
    ZodBoolean: () => ZodBoolean,
    ZodBranded: () => ZodBranded,
    ZodCatch: () => ZodCatch,
    ZodDate: () => ZodDate,
    ZodDefault: () => ZodDefault,
    ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
    ZodEffects: () => ZodEffects,
    ZodEnum: () => ZodEnum,
    ZodError: () => ZodError,
    ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
    ZodFunction: () => ZodFunction,
    ZodIntersection: () => ZodIntersection,
    ZodIssueCode: () => ZodIssueCode,
    ZodLazy: () => ZodLazy,
    ZodLiteral: () => ZodLiteral,
    ZodMap: () => ZodMap,
    ZodNaN: () => ZodNaN,
    ZodNativeEnum: () => ZodNativeEnum,
    ZodNever: () => ZodNever,
    ZodNull: () => ZodNull,
    ZodNullable: () => ZodNullable,
    ZodNumber: () => ZodNumber,
    ZodObject: () => ZodObject,
    ZodOptional: () => ZodOptional,
    ZodParsedType: () => ZodParsedType,
    ZodPipeline: () => ZodPipeline,
    ZodPromise: () => ZodPromise,
    ZodReadonly: () => ZodReadonly,
    ZodRecord: () => ZodRecord,
    ZodSchema: () => ZodType,
    ZodSet: () => ZodSet,
    ZodString: () => ZodString,
    ZodSymbol: () => ZodSymbol,
    ZodTransformer: () => ZodEffects,
    ZodTuple: () => ZodTuple,
    ZodType: () => ZodType,
    ZodUndefined: () => ZodUndefined,
    ZodUnion: () => ZodUnion,
    ZodUnknown: () => ZodUnknown,
    ZodVoid: () => ZodVoid,
    addIssueToContext: () => addIssueToContext,
    any: () => anyType,
    array: () => arrayType,
    bigint: () => bigIntType,
    boolean: () => booleanType,
    coerce: () => coerce,
    custom: () => custom,
    date: () => dateType,
    datetimeRegex: () => datetimeRegex,
    defaultErrorMap: () => en_default,
    discriminatedUnion: () => discriminatedUnionType,
    effect: () => effectsType,
    enum: () => enumType,
    function: () => functionType,
    getErrorMap: () => getErrorMap,
    getParsedType: () => getParsedType,
    instanceof: () => instanceOfType,
    intersection: () => intersectionType,
    isAborted: () => isAborted,
    isAsync: () => isAsync,
    isDirty: () => isDirty,
    isValid: () => isValid,
    late: () => late,
    lazy: () => lazyType,
    literal: () => literalType,
    makeIssue: () => makeIssue,
    map: () => mapType,
    nan: () => nanType,
    nativeEnum: () => nativeEnumType,
    never: () => neverType,
    null: () => nullType,
    nullable: () => nullableType,
    number: () => numberType,
    object: () => objectType,
    objectUtil: () => objectUtil,
    oboolean: () => oboolean,
    onumber: () => onumber,
    optional: () => optionalType,
    ostring: () => ostring,
    pipeline: () => pipelineType,
    preprocess: () => preprocessType,
    promise: () => promiseType,
    quotelessJson: () => quotelessJson,
    record: () => recordType,
    set: () => setType,
    setErrorMap: () => setErrorMap,
    strictObject: () => strictObjectType,
    string: () => stringType,
    symbol: () => symbolType,
    transformer: () => effectsType,
    tuple: () => tupleType,
    undefined: () => undefinedType,
    union: () => unionType,
    unknown: () => unknownType,
    util: () => util,
    void: () => voidType
  });

  // node_modules/zod/v3/helpers/util.js
  var util;
  (function(util2) {
    util2.assertEqual = (_) => {
    };
    function assertIs(_arg) {
    }
    util2.assertIs = assertIs;
    function assertNever(_x) {
      throw new Error();
    }
    util2.assertNever = assertNever;
    util2.arrayToEnum = (items) => {
      const obj = {};
      for (const item of items) {
        obj[item] = item;
      }
      return obj;
    };
    util2.getValidEnumValues = (obj) => {
      const validKeys = util2.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
      const filtered = {};
      for (const k of validKeys) {
        filtered[k] = obj[k];
      }
      return util2.objectValues(filtered);
    };
    util2.objectValues = (obj) => {
      return util2.objectKeys(obj).map(function(e) {
        return obj[e];
      });
    };
    util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
      const keys = [];
      for (const key2 in object) {
        if (Object.prototype.hasOwnProperty.call(object, key2)) {
          keys.push(key2);
        }
      }
      return keys;
    };
    util2.find = (arr, checker) => {
      for (const item of arr) {
        if (checker(item))
          return item;
      }
      return void 0;
    };
    util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
    function joinValues(array, separator = " | ") {
      return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
    }
    util2.joinValues = joinValues;
    util2.jsonStringifyReplacer = (_, value3) => {
      if (typeof value3 === "bigint") {
        return value3.toString();
      }
      return value3;
    };
  })(util || (util = {}));
  var objectUtil;
  (function(objectUtil2) {
    objectUtil2.mergeShapes = (first, second) => {
      return {
        ...first,
        ...second
        // second overwrites first
      };
    };
  })(objectUtil || (objectUtil = {}));
  var ZodParsedType = util.arrayToEnum([
    "string",
    "nan",
    "number",
    "integer",
    "float",
    "boolean",
    "date",
    "bigint",
    "symbol",
    "function",
    "undefined",
    "null",
    "array",
    "object",
    "unknown",
    "promise",
    "void",
    "never",
    "map",
    "set"
  ]);
  var getParsedType = (data) => {
    const t = typeof data;
    switch (t) {
      case "undefined":
        return ZodParsedType.undefined;
      case "string":
        return ZodParsedType.string;
      case "number":
        return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
      case "boolean":
        return ZodParsedType.boolean;
      case "function":
        return ZodParsedType.function;
      case "bigint":
        return ZodParsedType.bigint;
      case "symbol":
        return ZodParsedType.symbol;
      case "object":
        if (Array.isArray(data)) {
          return ZodParsedType.array;
        }
        if (data === null) {
          return ZodParsedType.null;
        }
        if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
          return ZodParsedType.promise;
        }
        if (typeof Map !== "undefined" && data instanceof Map) {
          return ZodParsedType.map;
        }
        if (typeof Set !== "undefined" && data instanceof Set) {
          return ZodParsedType.set;
        }
        if (typeof Date !== "undefined" && data instanceof Date) {
          return ZodParsedType.date;
        }
        return ZodParsedType.object;
      default:
        return ZodParsedType.unknown;
    }
  };

  // node_modules/zod/v3/ZodError.js
  var ZodIssueCode = util.arrayToEnum([
    "invalid_type",
    "invalid_literal",
    "custom",
    "invalid_union",
    "invalid_union_discriminator",
    "invalid_enum_value",
    "unrecognized_keys",
    "invalid_arguments",
    "invalid_return_type",
    "invalid_date",
    "invalid_string",
    "too_small",
    "too_big",
    "invalid_intersection_types",
    "not_multiple_of",
    "not_finite"
  ]);
  var quotelessJson = (obj) => {
    const json = JSON.stringify(obj, null, 2);
    return json.replace(/"([^"]+)":/g, "$1:");
  };
  var ZodError = class _ZodError extends Error {
    get errors() {
      return this.issues;
    }
    constructor(issues) {
      super();
      this.issues = [];
      this.addIssue = (sub) => {
        this.issues = [...this.issues, sub];
      };
      this.addIssues = (subs = []) => {
        this.issues = [...this.issues, ...subs];
      };
      const actualProto = new.target.prototype;
      if (Object.setPrototypeOf) {
        Object.setPrototypeOf(this, actualProto);
      } else {
        this.__proto__ = actualProto;
      }
      this.name = "ZodError";
      this.issues = issues;
    }
    format(_mapper) {
      const mapper = _mapper || function(issue) {
        return issue.message;
      };
      const fieldErrors = { _errors: [] };
      const processError = (error) => {
        for (const issue of error.issues) {
          if (issue.code === "invalid_union") {
            issue.unionErrors.map(processError);
          } else if (issue.code === "invalid_return_type") {
            processError(issue.returnTypeError);
          } else if (issue.code === "invalid_arguments") {
            processError(issue.argumentsError);
          } else if (issue.path.length === 0) {
            fieldErrors._errors.push(mapper(issue));
          } else {
            let curr = fieldErrors;
            let i = 0;
            while (i < issue.path.length) {
              const el2 = issue.path[i];
              const terminal = i === issue.path.length - 1;
              if (!terminal) {
                curr[el2] = curr[el2] || { _errors: [] };
              } else {
                curr[el2] = curr[el2] || { _errors: [] };
                curr[el2]._errors.push(mapper(issue));
              }
              curr = curr[el2];
              i++;
            }
          }
        }
      };
      processError(this);
      return fieldErrors;
    }
    static assert(value3) {
      if (!(value3 instanceof _ZodError)) {
        throw new Error(`Not a ZodError: ${value3}`);
      }
    }
    toString() {
      return this.message;
    }
    get message() {
      return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
    }
    get isEmpty() {
      return this.issues.length === 0;
    }
    flatten(mapper = (issue) => issue.message) {
      const fieldErrors = {};
      const formErrors = [];
      for (const sub of this.issues) {
        if (sub.path.length > 0) {
          const firstEl = sub.path[0];
          fieldErrors[firstEl] = fieldErrors[firstEl] || [];
          fieldErrors[firstEl].push(mapper(sub));
        } else {
          formErrors.push(mapper(sub));
        }
      }
      return { formErrors, fieldErrors };
    }
    get formErrors() {
      return this.flatten();
    }
  };
  ZodError.create = (issues) => {
    const error = new ZodError(issues);
    return error;
  };

  // node_modules/zod/v3/locales/en.js
  var errorMap = (issue, _ctx) => {
    let message;
    switch (issue.code) {
      case ZodIssueCode.invalid_type:
        if (issue.received === ZodParsedType.undefined) {
          message = "Required";
        } else {
          message = `Expected ${issue.expected}, received ${issue.received}`;
        }
        break;
      case ZodIssueCode.invalid_literal:
        message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
        break;
      case ZodIssueCode.unrecognized_keys:
        message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
        break;
      case ZodIssueCode.invalid_union:
        message = `Invalid input`;
        break;
      case ZodIssueCode.invalid_union_discriminator:
        message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
        break;
      case ZodIssueCode.invalid_enum_value:
        message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
        break;
      case ZodIssueCode.invalid_arguments:
        message = `Invalid function arguments`;
        break;
      case ZodIssueCode.invalid_return_type:
        message = `Invalid function return type`;
        break;
      case ZodIssueCode.invalid_date:
        message = `Invalid date`;
        break;
      case ZodIssueCode.invalid_string:
        if (typeof issue.validation === "object") {
          if ("includes" in issue.validation) {
            message = `Invalid input: must include "${issue.validation.includes}"`;
            if (typeof issue.validation.position === "number") {
              message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
            }
          } else if ("startsWith" in issue.validation) {
            message = `Invalid input: must start with "${issue.validation.startsWith}"`;
          } else if ("endsWith" in issue.validation) {
            message = `Invalid input: must end with "${issue.validation.endsWith}"`;
          } else {
            util.assertNever(issue.validation);
          }
        } else if (issue.validation !== "regex") {
          message = `Invalid ${issue.validation}`;
        } else {
          message = "Invalid";
        }
        break;
      case ZodIssueCode.too_small:
        if (issue.type === "array")
          message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
        else if (issue.type === "string")
          message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
        else if (issue.type === "number")
          message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
        else if (issue.type === "bigint")
          message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
        else if (issue.type === "date")
          message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
        else
          message = "Invalid input";
        break;
      case ZodIssueCode.too_big:
        if (issue.type === "array")
          message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
        else if (issue.type === "string")
          message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
        else if (issue.type === "number")
          message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
        else if (issue.type === "bigint")
          message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
        else if (issue.type === "date")
          message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
        else
          message = "Invalid input";
        break;
      case ZodIssueCode.custom:
        message = `Invalid input`;
        break;
      case ZodIssueCode.invalid_intersection_types:
        message = `Intersection results could not be merged`;
        break;
      case ZodIssueCode.not_multiple_of:
        message = `Number must be a multiple of ${issue.multipleOf}`;
        break;
      case ZodIssueCode.not_finite:
        message = "Number must be finite";
        break;
      default:
        message = _ctx.defaultError;
        util.assertNever(issue);
    }
    return { message };
  };
  var en_default = errorMap;

  // node_modules/zod/v3/errors.js
  var overrideErrorMap = en_default;
  function setErrorMap(map) {
    overrideErrorMap = map;
  }
  function getErrorMap() {
    return overrideErrorMap;
  }

  // node_modules/zod/v3/helpers/parseUtil.js
  var makeIssue = (params) => {
    const { data, path, errorMaps, issueData } = params;
    const fullPath = [...path, ...issueData.path || []];
    const fullIssue = {
      ...issueData,
      path: fullPath
    };
    if (issueData.message !== void 0) {
      return {
        ...issueData,
        path: fullPath,
        message: issueData.message
      };
    }
    let errorMessage = "";
    const maps = errorMaps.filter((m) => !!m).slice().reverse();
    for (const map of maps) {
      errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
    }
    return {
      ...issueData,
      path: fullPath,
      message: errorMessage
    };
  };
  var EMPTY_PATH = [];
  function addIssueToContext(ctx, issueData) {
    const overrideMap = getErrorMap();
    const issue = makeIssue({
      issueData,
      data: ctx.data,
      path: ctx.path,
      errorMaps: [
        ctx.common.contextualErrorMap,
        // contextual error map is first priority
        ctx.schemaErrorMap,
        // then schema-bound map if available
        overrideMap,
        // then global override map
        overrideMap === en_default ? void 0 : en_default
        // then global default map
      ].filter((x) => !!x)
    });
    ctx.common.issues.push(issue);
  }
  var ParseStatus = class _ParseStatus {
    constructor() {
      this.value = "valid";
    }
    dirty() {
      if (this.value === "valid")
        this.value = "dirty";
    }
    abort() {
      if (this.value !== "aborted")
        this.value = "aborted";
    }
    static mergeArray(status3, results) {
      const arrayValue = [];
      for (const s of results) {
        if (s.status === "aborted")
          return INVALID;
        if (s.status === "dirty")
          status3.dirty();
        arrayValue.push(s.value);
      }
      return { status: status3.value, value: arrayValue };
    }
    static async mergeObjectAsync(status3, pairs2) {
      const syncPairs = [];
      for (const pair of pairs2) {
        const key2 = await pair.key;
        const value3 = await pair.value;
        syncPairs.push({
          key: key2,
          value: value3
        });
      }
      return _ParseStatus.mergeObjectSync(status3, syncPairs);
    }
    static mergeObjectSync(status3, pairs2) {
      const finalObject = {};
      for (const pair of pairs2) {
        const { key: key2, value: value3 } = pair;
        if (key2.status === "aborted")
          return INVALID;
        if (value3.status === "aborted")
          return INVALID;
        if (key2.status === "dirty")
          status3.dirty();
        if (value3.status === "dirty")
          status3.dirty();
        if (key2.value !== "__proto__" && (typeof value3.value !== "undefined" || pair.alwaysSet)) {
          finalObject[key2.value] = value3.value;
        }
      }
      return { status: status3.value, value: finalObject };
    }
  };
  var INVALID = Object.freeze({
    status: "aborted"
  });
  var DIRTY = (value3) => ({ status: "dirty", value: value3 });
  var OK = (value3) => ({ status: "valid", value: value3 });
  var isAborted = (x) => x.status === "aborted";
  var isDirty = (x) => x.status === "dirty";
  var isValid = (x) => x.status === "valid";
  var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;

  // node_modules/zod/v3/helpers/errorUtil.js
  var errorUtil;
  (function(errorUtil2) {
    errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
    errorUtil2.toString = (message) => typeof message === "string" ? message : message?.message;
  })(errorUtil || (errorUtil = {}));

  // node_modules/zod/v3/types.js
  var ParseInputLazyPath = class {
    constructor(parent, value3, path, key2) {
      this._cachedPath = [];
      this.parent = parent;
      this.data = value3;
      this._path = path;
      this._key = key2;
    }
    get path() {
      if (!this._cachedPath.length) {
        if (Array.isArray(this._key)) {
          this._cachedPath.push(...this._path, ...this._key);
        } else {
          this._cachedPath.push(...this._path, this._key);
        }
      }
      return this._cachedPath;
    }
  };
  var handleResult = (ctx, result) => {
    if (isValid(result)) {
      return { success: true, data: result.value };
    } else {
      if (!ctx.common.issues.length) {
        throw new Error("Validation failed but no issues detected.");
      }
      return {
        success: false,
        get error() {
          if (this._error)
            return this._error;
          const error = new ZodError(ctx.common.issues);
          this._error = error;
          return this._error;
        }
      };
    }
  };
  function processCreateParams(params) {
    if (!params)
      return {};
    const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
    if (errorMap2 && (invalid_type_error || required_error)) {
      throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
    }
    if (errorMap2)
      return { errorMap: errorMap2, description };
    const customMap = (iss, ctx) => {
      const { message } = params;
      if (iss.code === "invalid_enum_value") {
        return { message: message ?? ctx.defaultError };
      }
      if (typeof ctx.data === "undefined") {
        return { message: message ?? required_error ?? ctx.defaultError };
      }
      if (iss.code !== "invalid_type")
        return { message: ctx.defaultError };
      return { message: message ?? invalid_type_error ?? ctx.defaultError };
    };
    return { errorMap: customMap, description };
  }
  var ZodType = class {
    get description() {
      return this._def.description;
    }
    _getType(input) {
      return getParsedType(input.data);
    }
    _getOrReturnCtx(input, ctx) {
      return ctx || {
        common: input.parent.common,
        data: input.data,
        parsedType: getParsedType(input.data),
        schemaErrorMap: this._def.errorMap,
        path: input.path,
        parent: input.parent
      };
    }
    _processInputParams(input) {
      return {
        status: new ParseStatus(),
        ctx: {
          common: input.parent.common,
          data: input.data,
          parsedType: getParsedType(input.data),
          schemaErrorMap: this._def.errorMap,
          path: input.path,
          parent: input.parent
        }
      };
    }
    _parseSync(input) {
      const result = this._parse(input);
      if (isAsync(result)) {
        throw new Error("Synchronous parse encountered promise.");
      }
      return result;
    }
    _parseAsync(input) {
      const result = this._parse(input);
      return Promise.resolve(result);
    }
    parse(data, params) {
      const result = this.safeParse(data, params);
      if (result.success)
        return result.data;
      throw result.error;
    }
    safeParse(data, params) {
      const ctx = {
        common: {
          issues: [],
          async: params?.async ?? false,
          contextualErrorMap: params?.errorMap
        },
        path: params?.path || [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data,
        parsedType: getParsedType(data)
      };
      const result = this._parseSync({ data, path: ctx.path, parent: ctx });
      return handleResult(ctx, result);
    }
    "~validate"(data) {
      const ctx = {
        common: {
          issues: [],
          async: !!this["~standard"].async
        },
        path: [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data,
        parsedType: getParsedType(data)
      };
      if (!this["~standard"].async) {
        try {
          const result = this._parseSync({ data, path: [], parent: ctx });
          return isValid(result) ? {
            value: result.value
          } : {
            issues: ctx.common.issues
          };
        } catch (err) {
          if (err?.message?.toLowerCase()?.includes("encountered")) {
            this["~standard"].async = true;
          }
          ctx.common = {
            issues: [],
            async: true
          };
        }
      }
      return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
        value: result.value
      } : {
        issues: ctx.common.issues
      });
    }
    async parseAsync(data, params) {
      const result = await this.safeParseAsync(data, params);
      if (result.success)
        return result.data;
      throw result.error;
    }
    async safeParseAsync(data, params) {
      const ctx = {
        common: {
          issues: [],
          contextualErrorMap: params?.errorMap,
          async: true
        },
        path: params?.path || [],
        schemaErrorMap: this._def.errorMap,
        parent: null,
        data,
        parsedType: getParsedType(data)
      };
      const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
      const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
      return handleResult(ctx, result);
    }
    refine(check2, message) {
      const getIssueProperties = (val) => {
        if (typeof message === "string" || typeof message === "undefined") {
          return { message };
        } else if (typeof message === "function") {
          return message(val);
        } else {
          return message;
        }
      };
      return this._refinement((val, ctx) => {
        const result = check2(val);
        const setError = () => ctx.addIssue({
          code: ZodIssueCode.custom,
          ...getIssueProperties(val)
        });
        if (typeof Promise !== "undefined" && result instanceof Promise) {
          return result.then((data) => {
            if (!data) {
              setError();
              return false;
            } else {
              return true;
            }
          });
        }
        if (!result) {
          setError();
          return false;
        } else {
          return true;
        }
      });
    }
    refinement(check2, refinementData) {
      return this._refinement((val, ctx) => {
        if (!check2(val)) {
          ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
          return false;
        } else {
          return true;
        }
      });
    }
    _refinement(refinement) {
      return new ZodEffects({
        schema: this,
        typeName: ZodFirstPartyTypeKind.ZodEffects,
        effect: { type: "refinement", refinement }
      });
    }
    superRefine(refinement) {
      return this._refinement(refinement);
    }
    constructor(def) {
      this.spa = this.safeParseAsync;
      this._def = def;
      this.parse = this.parse.bind(this);
      this.safeParse = this.safeParse.bind(this);
      this.parseAsync = this.parseAsync.bind(this);
      this.safeParseAsync = this.safeParseAsync.bind(this);
      this.spa = this.spa.bind(this);
      this.refine = this.refine.bind(this);
      this.refinement = this.refinement.bind(this);
      this.superRefine = this.superRefine.bind(this);
      this.optional = this.optional.bind(this);
      this.nullable = this.nullable.bind(this);
      this.nullish = this.nullish.bind(this);
      this.array = this.array.bind(this);
      this.promise = this.promise.bind(this);
      this.or = this.or.bind(this);
      this.and = this.and.bind(this);
      this.transform = this.transform.bind(this);
      this.brand = this.brand.bind(this);
      this.default = this.default.bind(this);
      this.catch = this.catch.bind(this);
      this.describe = this.describe.bind(this);
      this.pipe = this.pipe.bind(this);
      this.readonly = this.readonly.bind(this);
      this.isNullable = this.isNullable.bind(this);
      this.isOptional = this.isOptional.bind(this);
      this["~standard"] = {
        version: 1,
        vendor: "zod",
        validate: (data) => this["~validate"](data)
      };
    }
    optional() {
      return ZodOptional.create(this, this._def);
    }
    nullable() {
      return ZodNullable.create(this, this._def);
    }
    nullish() {
      return this.nullable().optional();
    }
    array() {
      return ZodArray.create(this);
    }
    promise() {
      return ZodPromise.create(this, this._def);
    }
    or(option) {
      return ZodUnion.create([this, option], this._def);
    }
    and(incoming) {
      return ZodIntersection.create(this, incoming, this._def);
    }
    transform(transform) {
      return new ZodEffects({
        ...processCreateParams(this._def),
        schema: this,
        typeName: ZodFirstPartyTypeKind.ZodEffects,
        effect: { type: "transform", transform }
      });
    }
    default(def) {
      const defaultValueFunc = typeof def === "function" ? def : () => def;
      return new ZodDefault({
        ...processCreateParams(this._def),
        innerType: this,
        defaultValue: defaultValueFunc,
        typeName: ZodFirstPartyTypeKind.ZodDefault
      });
    }
    brand() {
      return new ZodBranded({
        typeName: ZodFirstPartyTypeKind.ZodBranded,
        type: this,
        ...processCreateParams(this._def)
      });
    }
    catch(def) {
      const catchValueFunc = typeof def === "function" ? def : () => def;
      return new ZodCatch({
        ...processCreateParams(this._def),
        innerType: this,
        catchValue: catchValueFunc,
        typeName: ZodFirstPartyTypeKind.ZodCatch
      });
    }
    describe(description) {
      const This = this.constructor;
      return new This({
        ...this._def,
        description
      });
    }
    pipe(target) {
      return ZodPipeline.create(this, target);
    }
    readonly() {
      return ZodReadonly.create(this);
    }
    isOptional() {
      return this.safeParse(void 0).success;
    }
    isNullable() {
      return this.safeParse(null).success;
    }
  };
  var cuidRegex = /^c[^\s-]{8,}$/i;
  var cuid2Regex = /^[0-9a-z]+$/;
  var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
  var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
  var nanoidRegex = /^[a-z0-9_-]{21}$/i;
  var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
  var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
  var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
  var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
  var emojiRegex;
  var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
  var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
  var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
  var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
  var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
  var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
  var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
  var dateRegex = new RegExp(`^${dateRegexSource}$`);
  function timeRegexSource(args) {
    let secondsRegexSource = `[0-5]\\d`;
    if (args.precision) {
      secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
    } else if (args.precision == null) {
      secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
    }
    const secondsQuantifier = args.precision ? "+" : "?";
    return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
  }
  function timeRegex(args) {
    return new RegExp(`^${timeRegexSource(args)}$`);
  }
  function datetimeRegex(args) {
    let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
    const opts = [];
    opts.push(args.local ? `Z?` : `Z`);
    if (args.offset)
      opts.push(`([+-]\\d{2}:?\\d{2})`);
    regex = `${regex}(${opts.join("|")})`;
    return new RegExp(`^${regex}$`);
  }
  function isValidIP(ip, version3) {
    if ((version3 === "v4" || !version3) && ipv4Regex.test(ip)) {
      return true;
    }
    if ((version3 === "v6" || !version3) && ipv6Regex.test(ip)) {
      return true;
    }
    return false;
  }
  function isValidJWT(jwt, alg) {
    if (!jwtRegex.test(jwt))
      return false;
    try {
      const [header] = jwt.split(".");
      if (!header)
        return false;
      const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
      const decoded = JSON.parse(atob(base64));
      if (typeof decoded !== "object" || decoded === null)
        return false;
      if ("typ" in decoded && decoded?.typ !== "JWT")
        return false;
      if (!decoded.alg)
        return false;
      if (alg && decoded.alg !== alg)
        return false;
      return true;
    } catch {
      return false;
    }
  }
  function isValidCidr(ip, version3) {
    if ((version3 === "v4" || !version3) && ipv4CidrRegex.test(ip)) {
      return true;
    }
    if ((version3 === "v6" || !version3) && ipv6CidrRegex.test(ip)) {
      return true;
    }
    return false;
  }
  var ZodString = class _ZodString extends ZodType {
    _parse(input) {
      if (this._def.coerce) {
        input.data = String(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.string) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.string,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      const status3 = new ParseStatus();
      let ctx = void 0;
      for (const check2 of this._def.checks) {
        if (check2.kind === "min") {
          if (input.data.length < check2.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check2.value,
              type: "string",
              inclusive: true,
              exact: false,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "max") {
          if (input.data.length > check2.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check2.value,
              type: "string",
              inclusive: true,
              exact: false,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "length") {
          const tooBig = input.data.length > check2.value;
          const tooSmall = input.data.length < check2.value;
          if (tooBig || tooSmall) {
            ctx = this._getOrReturnCtx(input, ctx);
            if (tooBig) {
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_big,
                maximum: check2.value,
                type: "string",
                inclusive: true,
                exact: true,
                message: check2.message
              });
            } else if (tooSmall) {
              addIssueToContext(ctx, {
                code: ZodIssueCode.too_small,
                minimum: check2.value,
                type: "string",
                inclusive: true,
                exact: true,
                message: check2.message
              });
            }
            status3.dirty();
          }
        } else if (check2.kind === "email") {
          if (!emailRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "email",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "emoji") {
          if (!emojiRegex) {
            emojiRegex = new RegExp(_emojiRegex, "u");
          }
          if (!emojiRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "emoji",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "uuid") {
          if (!uuidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "uuid",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "nanoid") {
          if (!nanoidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "nanoid",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "cuid") {
          if (!cuidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "cuid",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "cuid2") {
          if (!cuid2Regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "cuid2",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "ulid") {
          if (!ulidRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "ulid",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "url") {
          try {
            new URL(input.data);
          } catch {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "url",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "regex") {
          check2.regex.lastIndex = 0;
          const testResult = check2.regex.test(input.data);
          if (!testResult) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "regex",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "trim") {
          input.data = input.data.trim();
        } else if (check2.kind === "includes") {
          if (!input.data.includes(check2.value, check2.position)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: { includes: check2.value, position: check2.position },
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "toLowerCase") {
          input.data = input.data.toLowerCase();
        } else if (check2.kind === "toUpperCase") {
          input.data = input.data.toUpperCase();
        } else if (check2.kind === "startsWith") {
          if (!input.data.startsWith(check2.value)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: { startsWith: check2.value },
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "endsWith") {
          if (!input.data.endsWith(check2.value)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: { endsWith: check2.value },
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "datetime") {
          const regex = datetimeRegex(check2);
          if (!regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: "datetime",
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "date") {
          const regex = dateRegex;
          if (!regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: "date",
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "time") {
          const regex = timeRegex(check2);
          if (!regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_string,
              validation: "time",
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "duration") {
          if (!durationRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "duration",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "ip") {
          if (!isValidIP(input.data, check2.version)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "ip",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "jwt") {
          if (!isValidJWT(input.data, check2.alg)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "jwt",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "cidr") {
          if (!isValidCidr(input.data, check2.version)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "cidr",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "base64") {
          if (!base64Regex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "base64",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "base64url") {
          if (!base64urlRegex.test(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              validation: "base64url",
              code: ZodIssueCode.invalid_string,
              message: check2.message
            });
            status3.dirty();
          }
        } else {
          util.assertNever(check2);
        }
      }
      return { status: status3.value, value: input.data };
    }
    _regex(regex, validation, message) {
      return this.refinement((data) => regex.test(data), {
        validation,
        code: ZodIssueCode.invalid_string,
        ...errorUtil.errToObj(message)
      });
    }
    _addCheck(check2) {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, check2]
      });
    }
    email(message) {
      return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
    }
    url(message) {
      return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
    }
    emoji(message) {
      return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
    }
    uuid(message) {
      return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
    }
    nanoid(message) {
      return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
    }
    cuid(message) {
      return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
    }
    cuid2(message) {
      return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
    }
    ulid(message) {
      return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
    }
    base64(message) {
      return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
    }
    base64url(message) {
      return this._addCheck({
        kind: "base64url",
        ...errorUtil.errToObj(message)
      });
    }
    jwt(options) {
      return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
    }
    ip(options) {
      return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
    }
    cidr(options) {
      return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
    }
    datetime(options) {
      if (typeof options === "string") {
        return this._addCheck({
          kind: "datetime",
          precision: null,
          offset: false,
          local: false,
          message: options
        });
      }
      return this._addCheck({
        kind: "datetime",
        precision: typeof options?.precision === "undefined" ? null : options?.precision,
        offset: options?.offset ?? false,
        local: options?.local ?? false,
        ...errorUtil.errToObj(options?.message)
      });
    }
    date(message) {
      return this._addCheck({ kind: "date", message });
    }
    time(options) {
      if (typeof options === "string") {
        return this._addCheck({
          kind: "time",
          precision: null,
          message: options
        });
      }
      return this._addCheck({
        kind: "time",
        precision: typeof options?.precision === "undefined" ? null : options?.precision,
        ...errorUtil.errToObj(options?.message)
      });
    }
    duration(message) {
      return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
    }
    regex(regex, message) {
      return this._addCheck({
        kind: "regex",
        regex,
        ...errorUtil.errToObj(message)
      });
    }
    includes(value3, options) {
      return this._addCheck({
        kind: "includes",
        value: value3,
        position: options?.position,
        ...errorUtil.errToObj(options?.message)
      });
    }
    startsWith(value3, message) {
      return this._addCheck({
        kind: "startsWith",
        value: value3,
        ...errorUtil.errToObj(message)
      });
    }
    endsWith(value3, message) {
      return this._addCheck({
        kind: "endsWith",
        value: value3,
        ...errorUtil.errToObj(message)
      });
    }
    min(minLength, message) {
      return this._addCheck({
        kind: "min",
        value: minLength,
        ...errorUtil.errToObj(message)
      });
    }
    max(maxLength, message) {
      return this._addCheck({
        kind: "max",
        value: maxLength,
        ...errorUtil.errToObj(message)
      });
    }
    length(len, message) {
      return this._addCheck({
        kind: "length",
        value: len,
        ...errorUtil.errToObj(message)
      });
    }
    /**
     * Equivalent to `.min(1)`
     */
    nonempty(message) {
      return this.min(1, errorUtil.errToObj(message));
    }
    trim() {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, { kind: "trim" }]
      });
    }
    toLowerCase() {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, { kind: "toLowerCase" }]
      });
    }
    toUpperCase() {
      return new _ZodString({
        ...this._def,
        checks: [...this._def.checks, { kind: "toUpperCase" }]
      });
    }
    get isDatetime() {
      return !!this._def.checks.find((ch) => ch.kind === "datetime");
    }
    get isDate() {
      return !!this._def.checks.find((ch) => ch.kind === "date");
    }
    get isTime() {
      return !!this._def.checks.find((ch) => ch.kind === "time");
    }
    get isDuration() {
      return !!this._def.checks.find((ch) => ch.kind === "duration");
    }
    get isEmail() {
      return !!this._def.checks.find((ch) => ch.kind === "email");
    }
    get isURL() {
      return !!this._def.checks.find((ch) => ch.kind === "url");
    }
    get isEmoji() {
      return !!this._def.checks.find((ch) => ch.kind === "emoji");
    }
    get isUUID() {
      return !!this._def.checks.find((ch) => ch.kind === "uuid");
    }
    get isNANOID() {
      return !!this._def.checks.find((ch) => ch.kind === "nanoid");
    }
    get isCUID() {
      return !!this._def.checks.find((ch) => ch.kind === "cuid");
    }
    get isCUID2() {
      return !!this._def.checks.find((ch) => ch.kind === "cuid2");
    }
    get isULID() {
      return !!this._def.checks.find((ch) => ch.kind === "ulid");
    }
    get isIP() {
      return !!this._def.checks.find((ch) => ch.kind === "ip");
    }
    get isCIDR() {
      return !!this._def.checks.find((ch) => ch.kind === "cidr");
    }
    get isBase64() {
      return !!this._def.checks.find((ch) => ch.kind === "base64");
    }
    get isBase64url() {
      return !!this._def.checks.find((ch) => ch.kind === "base64url");
    }
    get minLength() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min;
    }
    get maxLength() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max;
    }
  };
  ZodString.create = (params) => {
    return new ZodString({
      checks: [],
      typeName: ZodFirstPartyTypeKind.ZodString,
      coerce: params?.coerce ?? false,
      ...processCreateParams(params)
    });
  };
  function floatSafeRemainder(val, step) {
    const valDecCount = (val.toString().split(".")[1] || "").length;
    const stepDecCount = (step.toString().split(".")[1] || "").length;
    const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
    const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
    const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
    return valInt % stepInt / 10 ** decCount;
  }
  var ZodNumber = class _ZodNumber extends ZodType {
    constructor() {
      super(...arguments);
      this.min = this.gte;
      this.max = this.lte;
      this.step = this.multipleOf;
    }
    _parse(input) {
      if (this._def.coerce) {
        input.data = Number(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.number) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.number,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      let ctx = void 0;
      const status3 = new ParseStatus();
      for (const check2 of this._def.checks) {
        if (check2.kind === "int") {
          if (!util.isInteger(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.invalid_type,
              expected: "integer",
              received: "float",
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "min") {
          const tooSmall = check2.inclusive ? input.data < check2.value : input.data <= check2.value;
          if (tooSmall) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check2.value,
              type: "number",
              inclusive: check2.inclusive,
              exact: false,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "max") {
          const tooBig = check2.inclusive ? input.data > check2.value : input.data >= check2.value;
          if (tooBig) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check2.value,
              type: "number",
              inclusive: check2.inclusive,
              exact: false,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "multipleOf") {
          if (floatSafeRemainder(input.data, check2.value) !== 0) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.not_multiple_of,
              multipleOf: check2.value,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "finite") {
          if (!Number.isFinite(input.data)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.not_finite,
              message: check2.message
            });
            status3.dirty();
          }
        } else {
          util.assertNever(check2);
        }
      }
      return { status: status3.value, value: input.data };
    }
    gte(value3, message) {
      return this.setLimit("min", value3, true, errorUtil.toString(message));
    }
    gt(value3, message) {
      return this.setLimit("min", value3, false, errorUtil.toString(message));
    }
    lte(value3, message) {
      return this.setLimit("max", value3, true, errorUtil.toString(message));
    }
    lt(value3, message) {
      return this.setLimit("max", value3, false, errorUtil.toString(message));
    }
    setLimit(kind, value3, inclusive, message) {
      return new _ZodNumber({
        ...this._def,
        checks: [
          ...this._def.checks,
          {
            kind,
            value: value3,
            inclusive,
            message: errorUtil.toString(message)
          }
        ]
      });
    }
    _addCheck(check2) {
      return new _ZodNumber({
        ...this._def,
        checks: [...this._def.checks, check2]
      });
    }
    int(message) {
      return this._addCheck({
        kind: "int",
        message: errorUtil.toString(message)
      });
    }
    positive(message) {
      return this._addCheck({
        kind: "min",
        value: 0,
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    negative(message) {
      return this._addCheck({
        kind: "max",
        value: 0,
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    nonpositive(message) {
      return this._addCheck({
        kind: "max",
        value: 0,
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    nonnegative(message) {
      return this._addCheck({
        kind: "min",
        value: 0,
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    multipleOf(value3, message) {
      return this._addCheck({
        kind: "multipleOf",
        value: value3,
        message: errorUtil.toString(message)
      });
    }
    finite(message) {
      return this._addCheck({
        kind: "finite",
        message: errorUtil.toString(message)
      });
    }
    safe(message) {
      return this._addCheck({
        kind: "min",
        inclusive: true,
        value: Number.MIN_SAFE_INTEGER,
        message: errorUtil.toString(message)
      })._addCheck({
        kind: "max",
        inclusive: true,
        value: Number.MAX_SAFE_INTEGER,
        message: errorUtil.toString(message)
      });
    }
    get minValue() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min;
    }
    get maxValue() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max;
    }
    get isInt() {
      return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
    }
    get isFinite() {
      let max = null;
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
          return true;
        } else if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        } else if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return Number.isFinite(min) && Number.isFinite(max);
    }
  };
  ZodNumber.create = (params) => {
    return new ZodNumber({
      checks: [],
      typeName: ZodFirstPartyTypeKind.ZodNumber,
      coerce: params?.coerce || false,
      ...processCreateParams(params)
    });
  };
  var ZodBigInt = class _ZodBigInt extends ZodType {
    constructor() {
      super(...arguments);
      this.min = this.gte;
      this.max = this.lte;
    }
    _parse(input) {
      if (this._def.coerce) {
        try {
          input.data = BigInt(input.data);
        } catch {
          return this._getInvalidInput(input);
        }
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.bigint) {
        return this._getInvalidInput(input);
      }
      let ctx = void 0;
      const status3 = new ParseStatus();
      for (const check2 of this._def.checks) {
        if (check2.kind === "min") {
          const tooSmall = check2.inclusive ? input.data < check2.value : input.data <= check2.value;
          if (tooSmall) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              type: "bigint",
              minimum: check2.value,
              inclusive: check2.inclusive,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "max") {
          const tooBig = check2.inclusive ? input.data > check2.value : input.data >= check2.value;
          if (tooBig) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              type: "bigint",
              maximum: check2.value,
              inclusive: check2.inclusive,
              message: check2.message
            });
            status3.dirty();
          }
        } else if (check2.kind === "multipleOf") {
          if (input.data % check2.value !== BigInt(0)) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.not_multiple_of,
              multipleOf: check2.value,
              message: check2.message
            });
            status3.dirty();
          }
        } else {
          util.assertNever(check2);
        }
      }
      return { status: status3.value, value: input.data };
    }
    _getInvalidInput(input) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.bigint,
        received: ctx.parsedType
      });
      return INVALID;
    }
    gte(value3, message) {
      return this.setLimit("min", value3, true, errorUtil.toString(message));
    }
    gt(value3, message) {
      return this.setLimit("min", value3, false, errorUtil.toString(message));
    }
    lte(value3, message) {
      return this.setLimit("max", value3, true, errorUtil.toString(message));
    }
    lt(value3, message) {
      return this.setLimit("max", value3, false, errorUtil.toString(message));
    }
    setLimit(kind, value3, inclusive, message) {
      return new _ZodBigInt({
        ...this._def,
        checks: [
          ...this._def.checks,
          {
            kind,
            value: value3,
            inclusive,
            message: errorUtil.toString(message)
          }
        ]
      });
    }
    _addCheck(check2) {
      return new _ZodBigInt({
        ...this._def,
        checks: [...this._def.checks, check2]
      });
    }
    positive(message) {
      return this._addCheck({
        kind: "min",
        value: BigInt(0),
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    negative(message) {
      return this._addCheck({
        kind: "max",
        value: BigInt(0),
        inclusive: false,
        message: errorUtil.toString(message)
      });
    }
    nonpositive(message) {
      return this._addCheck({
        kind: "max",
        value: BigInt(0),
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    nonnegative(message) {
      return this._addCheck({
        kind: "min",
        value: BigInt(0),
        inclusive: true,
        message: errorUtil.toString(message)
      });
    }
    multipleOf(value3, message) {
      return this._addCheck({
        kind: "multipleOf",
        value: value3,
        message: errorUtil.toString(message)
      });
    }
    get minValue() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min;
    }
    get maxValue() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max;
    }
  };
  ZodBigInt.create = (params) => {
    return new ZodBigInt({
      checks: [],
      typeName: ZodFirstPartyTypeKind.ZodBigInt,
      coerce: params?.coerce ?? false,
      ...processCreateParams(params)
    });
  };
  var ZodBoolean = class extends ZodType {
    _parse(input) {
      if (this._def.coerce) {
        input.data = Boolean(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.boolean) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.boolean,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodBoolean.create = (params) => {
    return new ZodBoolean({
      typeName: ZodFirstPartyTypeKind.ZodBoolean,
      coerce: params?.coerce || false,
      ...processCreateParams(params)
    });
  };
  var ZodDate = class _ZodDate extends ZodType {
    _parse(input) {
      if (this._def.coerce) {
        input.data = new Date(input.data);
      }
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.date) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.date,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      if (Number.isNaN(input.data.getTime())) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_date
        });
        return INVALID;
      }
      const status3 = new ParseStatus();
      let ctx = void 0;
      for (const check2 of this._def.checks) {
        if (check2.kind === "min") {
          if (input.data.getTime() < check2.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              message: check2.message,
              inclusive: true,
              exact: false,
              minimum: check2.value,
              type: "date"
            });
            status3.dirty();
          }
        } else if (check2.kind === "max") {
          if (input.data.getTime() > check2.value) {
            ctx = this._getOrReturnCtx(input, ctx);
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              message: check2.message,
              inclusive: true,
              exact: false,
              maximum: check2.value,
              type: "date"
            });
            status3.dirty();
          }
        } else {
          util.assertNever(check2);
        }
      }
      return {
        status: status3.value,
        value: new Date(input.data.getTime())
      };
    }
    _addCheck(check2) {
      return new _ZodDate({
        ...this._def,
        checks: [...this._def.checks, check2]
      });
    }
    min(minDate, message) {
      return this._addCheck({
        kind: "min",
        value: minDate.getTime(),
        message: errorUtil.toString(message)
      });
    }
    max(maxDate, message) {
      return this._addCheck({
        kind: "max",
        value: maxDate.getTime(),
        message: errorUtil.toString(message)
      });
    }
    get minDate() {
      let min = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "min") {
          if (min === null || ch.value > min)
            min = ch.value;
        }
      }
      return min != null ? new Date(min) : null;
    }
    get maxDate() {
      let max = null;
      for (const ch of this._def.checks) {
        if (ch.kind === "max") {
          if (max === null || ch.value < max)
            max = ch.value;
        }
      }
      return max != null ? new Date(max) : null;
    }
  };
  ZodDate.create = (params) => {
    return new ZodDate({
      checks: [],
      coerce: params?.coerce || false,
      typeName: ZodFirstPartyTypeKind.ZodDate,
      ...processCreateParams(params)
    });
  };
  var ZodSymbol = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.symbol) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.symbol,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodSymbol.create = (params) => {
    return new ZodSymbol({
      typeName: ZodFirstPartyTypeKind.ZodSymbol,
      ...processCreateParams(params)
    });
  };
  var ZodUndefined = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.undefined) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.undefined,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodUndefined.create = (params) => {
    return new ZodUndefined({
      typeName: ZodFirstPartyTypeKind.ZodUndefined,
      ...processCreateParams(params)
    });
  };
  var ZodNull = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.null) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.null,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodNull.create = (params) => {
    return new ZodNull({
      typeName: ZodFirstPartyTypeKind.ZodNull,
      ...processCreateParams(params)
    });
  };
  var ZodAny = class extends ZodType {
    constructor() {
      super(...arguments);
      this._any = true;
    }
    _parse(input) {
      return OK(input.data);
    }
  };
  ZodAny.create = (params) => {
    return new ZodAny({
      typeName: ZodFirstPartyTypeKind.ZodAny,
      ...processCreateParams(params)
    });
  };
  var ZodUnknown = class extends ZodType {
    constructor() {
      super(...arguments);
      this._unknown = true;
    }
    _parse(input) {
      return OK(input.data);
    }
  };
  ZodUnknown.create = (params) => {
    return new ZodUnknown({
      typeName: ZodFirstPartyTypeKind.ZodUnknown,
      ...processCreateParams(params)
    });
  };
  var ZodNever = class extends ZodType {
    _parse(input) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.never,
        received: ctx.parsedType
      });
      return INVALID;
    }
  };
  ZodNever.create = (params) => {
    return new ZodNever({
      typeName: ZodFirstPartyTypeKind.ZodNever,
      ...processCreateParams(params)
    });
  };
  var ZodVoid = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.undefined) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.void,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return OK(input.data);
    }
  };
  ZodVoid.create = (params) => {
    return new ZodVoid({
      typeName: ZodFirstPartyTypeKind.ZodVoid,
      ...processCreateParams(params)
    });
  };
  var ZodArray = class _ZodArray extends ZodType {
    _parse(input) {
      const { ctx, status: status3 } = this._processInputParams(input);
      const def = this._def;
      if (ctx.parsedType !== ZodParsedType.array) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.array,
          received: ctx.parsedType
        });
        return INVALID;
      }
      if (def.exactLength !== null) {
        const tooBig = ctx.data.length > def.exactLength.value;
        const tooSmall = ctx.data.length < def.exactLength.value;
        if (tooBig || tooSmall) {
          addIssueToContext(ctx, {
            code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
            minimum: tooSmall ? def.exactLength.value : void 0,
            maximum: tooBig ? def.exactLength.value : void 0,
            type: "array",
            inclusive: true,
            exact: true,
            message: def.exactLength.message
          });
          status3.dirty();
        }
      }
      if (def.minLength !== null) {
        if (ctx.data.length < def.minLength.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: def.minLength.value,
            type: "array",
            inclusive: true,
            exact: false,
            message: def.minLength.message
          });
          status3.dirty();
        }
      }
      if (def.maxLength !== null) {
        if (ctx.data.length > def.maxLength.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: def.maxLength.value,
            type: "array",
            inclusive: true,
            exact: false,
            message: def.maxLength.message
          });
          status3.dirty();
        }
      }
      if (ctx.common.async) {
        return Promise.all([...ctx.data].map((item, i) => {
          return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
        })).then((result2) => {
          return ParseStatus.mergeArray(status3, result2);
        });
      }
      const result = [...ctx.data].map((item, i) => {
        return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      });
      return ParseStatus.mergeArray(status3, result);
    }
    get element() {
      return this._def.type;
    }
    min(minLength, message) {
      return new _ZodArray({
        ...this._def,
        minLength: { value: minLength, message: errorUtil.toString(message) }
      });
    }
    max(maxLength, message) {
      return new _ZodArray({
        ...this._def,
        maxLength: { value: maxLength, message: errorUtil.toString(message) }
      });
    }
    length(len, message) {
      return new _ZodArray({
        ...this._def,
        exactLength: { value: len, message: errorUtil.toString(message) }
      });
    }
    nonempty(message) {
      return this.min(1, message);
    }
  };
  ZodArray.create = (schema2, params) => {
    return new ZodArray({
      type: schema2,
      minLength: null,
      maxLength: null,
      exactLength: null,
      typeName: ZodFirstPartyTypeKind.ZodArray,
      ...processCreateParams(params)
    });
  };
  function deepPartialify(schema2) {
    if (schema2 instanceof ZodObject) {
      const newShape = {};
      for (const key2 in schema2.shape) {
        const fieldSchema = schema2.shape[key2];
        newShape[key2] = ZodOptional.create(deepPartialify(fieldSchema));
      }
      return new ZodObject({
        ...schema2._def,
        shape: () => newShape
      });
    } else if (schema2 instanceof ZodArray) {
      return new ZodArray({
        ...schema2._def,
        type: deepPartialify(schema2.element)
      });
    } else if (schema2 instanceof ZodOptional) {
      return ZodOptional.create(deepPartialify(schema2.unwrap()));
    } else if (schema2 instanceof ZodNullable) {
      return ZodNullable.create(deepPartialify(schema2.unwrap()));
    } else if (schema2 instanceof ZodTuple) {
      return ZodTuple.create(schema2.items.map((item) => deepPartialify(item)));
    } else {
      return schema2;
    }
  }
  var ZodObject = class _ZodObject extends ZodType {
    constructor() {
      super(...arguments);
      this._cached = null;
      this.nonstrict = this.passthrough;
      this.augment = this.extend;
    }
    _getCached() {
      if (this._cached !== null)
        return this._cached;
      const shape3 = this._def.shape();
      const keys = util.objectKeys(shape3);
      this._cached = { shape: shape3, keys };
      return this._cached;
    }
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.object) {
        const ctx2 = this._getOrReturnCtx(input);
        addIssueToContext(ctx2, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.object,
          received: ctx2.parsedType
        });
        return INVALID;
      }
      const { status: status3, ctx } = this._processInputParams(input);
      const { shape: shape3, keys: shapeKeys } = this._getCached();
      const extraKeys = [];
      if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
        for (const key2 in ctx.data) {
          if (!shapeKeys.includes(key2)) {
            extraKeys.push(key2);
          }
        }
      }
      const pairs2 = [];
      for (const key2 of shapeKeys) {
        const keyValidator = shape3[key2];
        const value3 = ctx.data[key2];
        pairs2.push({
          key: { status: "valid", value: key2 },
          value: keyValidator._parse(new ParseInputLazyPath(ctx, value3, ctx.path, key2)),
          alwaysSet: key2 in ctx.data
        });
      }
      if (this._def.catchall instanceof ZodNever) {
        const unknownKeys = this._def.unknownKeys;
        if (unknownKeys === "passthrough") {
          for (const key2 of extraKeys) {
            pairs2.push({
              key: { status: "valid", value: key2 },
              value: { status: "valid", value: ctx.data[key2] }
            });
          }
        } else if (unknownKeys === "strict") {
          if (extraKeys.length > 0) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.unrecognized_keys,
              keys: extraKeys
            });
            status3.dirty();
          }
        } else if (unknownKeys === "strip") {
        } else {
          throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
        }
      } else {
        const catchall = this._def.catchall;
        for (const key2 of extraKeys) {
          const value3 = ctx.data[key2];
          pairs2.push({
            key: { status: "valid", value: key2 },
            value: catchall._parse(
              new ParseInputLazyPath(ctx, value3, ctx.path, key2)
              //, ctx.child(key), value, getParsedType(value)
            ),
            alwaysSet: key2 in ctx.data
          });
        }
      }
      if (ctx.common.async) {
        return Promise.resolve().then(async () => {
          const syncPairs = [];
          for (const pair of pairs2) {
            const key2 = await pair.key;
            const value3 = await pair.value;
            syncPairs.push({
              key: key2,
              value: value3,
              alwaysSet: pair.alwaysSet
            });
          }
          return syncPairs;
        }).then((syncPairs) => {
          return ParseStatus.mergeObjectSync(status3, syncPairs);
        });
      } else {
        return ParseStatus.mergeObjectSync(status3, pairs2);
      }
    }
    get shape() {
      return this._def.shape();
    }
    strict(message) {
      errorUtil.errToObj;
      return new _ZodObject({
        ...this._def,
        unknownKeys: "strict",
        ...message !== void 0 ? {
          errorMap: (issue, ctx) => {
            const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
            if (issue.code === "unrecognized_keys")
              return {
                message: errorUtil.errToObj(message).message ?? defaultError
              };
            return {
              message: defaultError
            };
          }
        } : {}
      });
    }
    strip() {
      return new _ZodObject({
        ...this._def,
        unknownKeys: "strip"
      });
    }
    passthrough() {
      return new _ZodObject({
        ...this._def,
        unknownKeys: "passthrough"
      });
    }
    // const AugmentFactory =
    //   <Def extends ZodObjectDef>(def: Def) =>
    //   <Augmentation extends ZodRawShape>(
    //     augmentation: Augmentation
    //   ): ZodObject<
    //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
    //     Def["unknownKeys"],
    //     Def["catchall"]
    //   > => {
    //     return new ZodObject({
    //       ...def,
    //       shape: () => ({
    //         ...def.shape(),
    //         ...augmentation,
    //       }),
    //     }) as any;
    //   };
    extend(augmentation) {
      return new _ZodObject({
        ...this._def,
        shape: () => ({
          ...this._def.shape(),
          ...augmentation
        })
      });
    }
    /**
     * Prior to zod@1.0.12 there was a bug in the
     * inferred type of merged objects. Please
     * upgrade if you are experiencing issues.
     */
    merge(merging) {
      const merged = new _ZodObject({
        unknownKeys: merging._def.unknownKeys,
        catchall: merging._def.catchall,
        shape: () => ({
          ...this._def.shape(),
          ...merging._def.shape()
        }),
        typeName: ZodFirstPartyTypeKind.ZodObject
      });
      return merged;
    }
    // merge<
    //   Incoming extends AnyZodObject,
    //   Augmentation extends Incoming["shape"],
    //   NewOutput extends {
    //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
    //       ? Augmentation[k]["_output"]
    //       : k extends keyof Output
    //       ? Output[k]
    //       : never;
    //   },
    //   NewInput extends {
    //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
    //       ? Augmentation[k]["_input"]
    //       : k extends keyof Input
    //       ? Input[k]
    //       : never;
    //   }
    // >(
    //   merging: Incoming
    // ): ZodObject<
    //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
    //   Incoming["_def"]["unknownKeys"],
    //   Incoming["_def"]["catchall"],
    //   NewOutput,
    //   NewInput
    // > {
    //   const merged: any = new ZodObject({
    //     unknownKeys: merging._def.unknownKeys,
    //     catchall: merging._def.catchall,
    //     shape: () =>
    //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
    //     typeName: ZodFirstPartyTypeKind.ZodObject,
    //   }) as any;
    //   return merged;
    // }
    setKey(key2, schema2) {
      return this.augment({ [key2]: schema2 });
    }
    // merge<Incoming extends AnyZodObject>(
    //   merging: Incoming
    // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
    // ZodObject<
    //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
    //   Incoming["_def"]["unknownKeys"],
    //   Incoming["_def"]["catchall"]
    // > {
    //   // const mergedShape = objectUtil.mergeShapes(
    //   //   this._def.shape(),
    //   //   merging._def.shape()
    //   // );
    //   const merged: any = new ZodObject({
    //     unknownKeys: merging._def.unknownKeys,
    //     catchall: merging._def.catchall,
    //     shape: () =>
    //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
    //     typeName: ZodFirstPartyTypeKind.ZodObject,
    //   }) as any;
    //   return merged;
    // }
    catchall(index) {
      return new _ZodObject({
        ...this._def,
        catchall: index
      });
    }
    pick(mask) {
      const shape3 = {};
      for (const key2 of util.objectKeys(mask)) {
        if (mask[key2] && this.shape[key2]) {
          shape3[key2] = this.shape[key2];
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => shape3
      });
    }
    omit(mask) {
      const shape3 = {};
      for (const key2 of util.objectKeys(this.shape)) {
        if (!mask[key2]) {
          shape3[key2] = this.shape[key2];
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => shape3
      });
    }
    /**
     * @deprecated
     */
    deepPartial() {
      return deepPartialify(this);
    }
    partial(mask) {
      const newShape = {};
      for (const key2 of util.objectKeys(this.shape)) {
        const fieldSchema = this.shape[key2];
        if (mask && !mask[key2]) {
          newShape[key2] = fieldSchema;
        } else {
          newShape[key2] = fieldSchema.optional();
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => newShape
      });
    }
    required(mask) {
      const newShape = {};
      for (const key2 of util.objectKeys(this.shape)) {
        if (mask && !mask[key2]) {
          newShape[key2] = this.shape[key2];
        } else {
          const fieldSchema = this.shape[key2];
          let newField = fieldSchema;
          while (newField instanceof ZodOptional) {
            newField = newField._def.innerType;
          }
          newShape[key2] = newField;
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => newShape
      });
    }
    keyof() {
      return createZodEnum(util.objectKeys(this.shape));
    }
  };
  ZodObject.create = (shape3, params) => {
    return new ZodObject({
      shape: () => shape3,
      unknownKeys: "strip",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  ZodObject.strictCreate = (shape3, params) => {
    return new ZodObject({
      shape: () => shape3,
      unknownKeys: "strict",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  ZodObject.lazycreate = (shape3, params) => {
    return new ZodObject({
      shape: shape3,
      unknownKeys: "strip",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  var ZodUnion = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const options = this._def.options;
      function handleResults(results) {
        for (const result of results) {
          if (result.result.status === "valid") {
            return result.result;
          }
        }
        for (const result of results) {
          if (result.result.status === "dirty") {
            ctx.common.issues.push(...result.ctx.common.issues);
            return result.result;
          }
        }
        const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_union,
          unionErrors
        });
        return INVALID;
      }
      if (ctx.common.async) {
        return Promise.all(options.map(async (option) => {
          const childCtx = {
            ...ctx,
            common: {
              ...ctx.common,
              issues: []
            },
            parent: null
          };
          return {
            result: await option._parseAsync({
              data: ctx.data,
              path: ctx.path,
              parent: childCtx
            }),
            ctx: childCtx
          };
        })).then(handleResults);
      } else {
        let dirty2 = void 0;
        const issues = [];
        for (const option of options) {
          const childCtx = {
            ...ctx,
            common: {
              ...ctx.common,
              issues: []
            },
            parent: null
          };
          const result = option._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          });
          if (result.status === "valid") {
            return result;
          } else if (result.status === "dirty" && !dirty2) {
            dirty2 = { result, ctx: childCtx };
          }
          if (childCtx.common.issues.length) {
            issues.push(childCtx.common.issues);
          }
        }
        if (dirty2) {
          ctx.common.issues.push(...dirty2.ctx.common.issues);
          return dirty2.result;
        }
        const unionErrors = issues.map((issues2) => new ZodError(issues2));
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_union,
          unionErrors
        });
        return INVALID;
      }
    }
    get options() {
      return this._def.options;
    }
  };
  ZodUnion.create = (types, params) => {
    return new ZodUnion({
      options: types,
      typeName: ZodFirstPartyTypeKind.ZodUnion,
      ...processCreateParams(params)
    });
  };
  var getDiscriminator = (type2) => {
    if (type2 instanceof ZodLazy) {
      return getDiscriminator(type2.schema);
    } else if (type2 instanceof ZodEffects) {
      return getDiscriminator(type2.innerType());
    } else if (type2 instanceof ZodLiteral) {
      return [type2.value];
    } else if (type2 instanceof ZodEnum) {
      return type2.options;
    } else if (type2 instanceof ZodNativeEnum) {
      return util.objectValues(type2.enum);
    } else if (type2 instanceof ZodDefault) {
      return getDiscriminator(type2._def.innerType);
    } else if (type2 instanceof ZodUndefined) {
      return [void 0];
    } else if (type2 instanceof ZodNull) {
      return [null];
    } else if (type2 instanceof ZodOptional) {
      return [void 0, ...getDiscriminator(type2.unwrap())];
    } else if (type2 instanceof ZodNullable) {
      return [null, ...getDiscriminator(type2.unwrap())];
    } else if (type2 instanceof ZodBranded) {
      return getDiscriminator(type2.unwrap());
    } else if (type2 instanceof ZodReadonly) {
      return getDiscriminator(type2.unwrap());
    } else if (type2 instanceof ZodCatch) {
      return getDiscriminator(type2._def.innerType);
    } else {
      return [];
    }
  };
  var ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.object) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.object,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const discriminator = this.discriminator;
      const discriminatorValue = ctx.data[discriminator];
      const option = this.optionsMap.get(discriminatorValue);
      if (!option) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_union_discriminator,
          options: Array.from(this.optionsMap.keys()),
          path: [discriminator]
        });
        return INVALID;
      }
      if (ctx.common.async) {
        return option._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
      } else {
        return option._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
      }
    }
    get discriminator() {
      return this._def.discriminator;
    }
    get options() {
      return this._def.options;
    }
    get optionsMap() {
      return this._def.optionsMap;
    }
    /**
     * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
     * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
     * have a different value for each object in the union.
     * @param discriminator the name of the discriminator property
     * @param types an array of object schemas
     * @param params
     */
    static create(discriminator, options, params) {
      const optionsMap = /* @__PURE__ */ new Map();
      for (const type2 of options) {
        const discriminatorValues = getDiscriminator(type2.shape[discriminator]);
        if (!discriminatorValues.length) {
          throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
        }
        for (const value3 of discriminatorValues) {
          if (optionsMap.has(value3)) {
            throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value3)}`);
          }
          optionsMap.set(value3, type2);
        }
      }
      return new _ZodDiscriminatedUnion({
        typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
        discriminator,
        options,
        optionsMap,
        ...processCreateParams(params)
      });
    }
  };
  function mergeValues(a, b) {
    const aType = getParsedType(a);
    const bType = getParsedType(b);
    if (a === b) {
      return { valid: true, data: a };
    } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
      const bKeys = util.objectKeys(b);
      const sharedKeys = util.objectKeys(a).filter((key2) => bKeys.indexOf(key2) !== -1);
      const newObj = { ...a, ...b };
      for (const key2 of sharedKeys) {
        const sharedValue = mergeValues(a[key2], b[key2]);
        if (!sharedValue.valid) {
          return { valid: false };
        }
        newObj[key2] = sharedValue.data;
      }
      return { valid: true, data: newObj };
    } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
      if (a.length !== b.length) {
        return { valid: false };
      }
      const newArray = [];
      for (let index = 0; index < a.length; index++) {
        const itemA = a[index];
        const itemB = b[index];
        const sharedValue = mergeValues(itemA, itemB);
        if (!sharedValue.valid) {
          return { valid: false };
        }
        newArray.push(sharedValue.data);
      }
      return { valid: true, data: newArray };
    } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) {
      return { valid: true, data: a };
    } else {
      return { valid: false };
    }
  }
  var ZodIntersection = class extends ZodType {
    _parse(input) {
      const { status: status3, ctx } = this._processInputParams(input);
      const handleParsed = (parsedLeft, parsedRight) => {
        if (isAborted(parsedLeft) || isAborted(parsedRight)) {
          return INVALID;
        }
        const merged = mergeValues(parsedLeft.value, parsedRight.value);
        if (!merged.valid) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_intersection_types
          });
          return INVALID;
        }
        if (isDirty(parsedLeft) || isDirty(parsedRight)) {
          status3.dirty();
        }
        return { status: status3.value, value: merged.data };
      };
      if (ctx.common.async) {
        return Promise.all([
          this._def.left._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          }),
          this._def.right._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          })
        ]).then(([left, right]) => handleParsed(left, right));
      } else {
        return handleParsed(this._def.left._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }), this._def.right._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }));
      }
    }
  };
  ZodIntersection.create = (left, right, params) => {
    return new ZodIntersection({
      left,
      right,
      typeName: ZodFirstPartyTypeKind.ZodIntersection,
      ...processCreateParams(params)
    });
  };
  var ZodTuple = class _ZodTuple extends ZodType {
    _parse(input) {
      const { status: status3, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.array) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.array,
          received: ctx.parsedType
        });
        return INVALID;
      }
      if (ctx.data.length < this._def.items.length) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: this._def.items.length,
          inclusive: true,
          exact: false,
          type: "array"
        });
        return INVALID;
      }
      const rest = this._def.rest;
      if (!rest && ctx.data.length > this._def.items.length) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: this._def.items.length,
          inclusive: true,
          exact: false,
          type: "array"
        });
        status3.dirty();
      }
      const items = [...ctx.data].map((item, itemIndex) => {
        const schema2 = this._def.items[itemIndex] || this._def.rest;
        if (!schema2)
          return null;
        return schema2._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
      }).filter((x) => !!x);
      if (ctx.common.async) {
        return Promise.all(items).then((results) => {
          return ParseStatus.mergeArray(status3, results);
        });
      } else {
        return ParseStatus.mergeArray(status3, items);
      }
    }
    get items() {
      return this._def.items;
    }
    rest(rest) {
      return new _ZodTuple({
        ...this._def,
        rest
      });
    }
  };
  ZodTuple.create = (schemas, params) => {
    if (!Array.isArray(schemas)) {
      throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
    }
    return new ZodTuple({
      items: schemas,
      typeName: ZodFirstPartyTypeKind.ZodTuple,
      rest: null,
      ...processCreateParams(params)
    });
  };
  var ZodRecord = class _ZodRecord extends ZodType {
    get keySchema() {
      return this._def.keyType;
    }
    get valueSchema() {
      return this._def.valueType;
    }
    _parse(input) {
      const { status: status3, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.object) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.object,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const pairs2 = [];
      const keyType = this._def.keyType;
      const valueType = this._def.valueType;
      for (const key2 in ctx.data) {
        pairs2.push({
          key: keyType._parse(new ParseInputLazyPath(ctx, key2, ctx.path, key2)),
          value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key2], ctx.path, key2)),
          alwaysSet: key2 in ctx.data
        });
      }
      if (ctx.common.async) {
        return ParseStatus.mergeObjectAsync(status3, pairs2);
      } else {
        return ParseStatus.mergeObjectSync(status3, pairs2);
      }
    }
    get element() {
      return this._def.valueType;
    }
    static create(first, second, third) {
      if (second instanceof ZodType) {
        return new _ZodRecord({
          keyType: first,
          valueType: second,
          typeName: ZodFirstPartyTypeKind.ZodRecord,
          ...processCreateParams(third)
        });
      }
      return new _ZodRecord({
        keyType: ZodString.create(),
        valueType: first,
        typeName: ZodFirstPartyTypeKind.ZodRecord,
        ...processCreateParams(second)
      });
    }
  };
  var ZodMap = class extends ZodType {
    get keySchema() {
      return this._def.keyType;
    }
    get valueSchema() {
      return this._def.valueType;
    }
    _parse(input) {
      const { status: status3, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.map) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.map,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const keyType = this._def.keyType;
      const valueType = this._def.valueType;
      const pairs2 = [...ctx.data.entries()].map(([key2, value3], index) => {
        return {
          key: keyType._parse(new ParseInputLazyPath(ctx, key2, ctx.path, [index, "key"])),
          value: valueType._parse(new ParseInputLazyPath(ctx, value3, ctx.path, [index, "value"]))
        };
      });
      if (ctx.common.async) {
        const finalMap = /* @__PURE__ */ new Map();
        return Promise.resolve().then(async () => {
          for (const pair of pairs2) {
            const key2 = await pair.key;
            const value3 = await pair.value;
            if (key2.status === "aborted" || value3.status === "aborted") {
              return INVALID;
            }
            if (key2.status === "dirty" || value3.status === "dirty") {
              status3.dirty();
            }
            finalMap.set(key2.value, value3.value);
          }
          return { status: status3.value, value: finalMap };
        });
      } else {
        const finalMap = /* @__PURE__ */ new Map();
        for (const pair of pairs2) {
          const key2 = pair.key;
          const value3 = pair.value;
          if (key2.status === "aborted" || value3.status === "aborted") {
            return INVALID;
          }
          if (key2.status === "dirty" || value3.status === "dirty") {
            status3.dirty();
          }
          finalMap.set(key2.value, value3.value);
        }
        return { status: status3.value, value: finalMap };
      }
    }
  };
  ZodMap.create = (keyType, valueType, params) => {
    return new ZodMap({
      valueType,
      keyType,
      typeName: ZodFirstPartyTypeKind.ZodMap,
      ...processCreateParams(params)
    });
  };
  var ZodSet = class _ZodSet extends ZodType {
    _parse(input) {
      const { status: status3, ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.set) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.set,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const def = this._def;
      if (def.minSize !== null) {
        if (ctx.data.size < def.minSize.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: def.minSize.value,
            type: "set",
            inclusive: true,
            exact: false,
            message: def.minSize.message
          });
          status3.dirty();
        }
      }
      if (def.maxSize !== null) {
        if (ctx.data.size > def.maxSize.value) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: def.maxSize.value,
            type: "set",
            inclusive: true,
            exact: false,
            message: def.maxSize.message
          });
          status3.dirty();
        }
      }
      const valueType = this._def.valueType;
      function finalizeSet(elements2) {
        const parsedSet = /* @__PURE__ */ new Set();
        for (const element of elements2) {
          if (element.status === "aborted")
            return INVALID;
          if (element.status === "dirty")
            status3.dirty();
          parsedSet.add(element.value);
        }
        return { status: status3.value, value: parsedSet };
      }
      const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
      if (ctx.common.async) {
        return Promise.all(elements).then((elements2) => finalizeSet(elements2));
      } else {
        return finalizeSet(elements);
      }
    }
    min(minSize, message) {
      return new _ZodSet({
        ...this._def,
        minSize: { value: minSize, message: errorUtil.toString(message) }
      });
    }
    max(maxSize, message) {
      return new _ZodSet({
        ...this._def,
        maxSize: { value: maxSize, message: errorUtil.toString(message) }
      });
    }
    size(size2, message) {
      return this.min(size2, message).max(size2, message);
    }
    nonempty(message) {
      return this.min(1, message);
    }
  };
  ZodSet.create = (valueType, params) => {
    return new ZodSet({
      valueType,
      minSize: null,
      maxSize: null,
      typeName: ZodFirstPartyTypeKind.ZodSet,
      ...processCreateParams(params)
    });
  };
  var ZodFunction = class _ZodFunction extends ZodType {
    constructor() {
      super(...arguments);
      this.validate = this.implement;
    }
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.function) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.function,
          received: ctx.parsedType
        });
        return INVALID;
      }
      function makeArgsIssue(args, error) {
        return makeIssue({
          data: args,
          path: ctx.path,
          errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
          issueData: {
            code: ZodIssueCode.invalid_arguments,
            argumentsError: error
          }
        });
      }
      function makeReturnsIssue(returns, error) {
        return makeIssue({
          data: returns,
          path: ctx.path,
          errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
          issueData: {
            code: ZodIssueCode.invalid_return_type,
            returnTypeError: error
          }
        });
      }
      const params = { errorMap: ctx.common.contextualErrorMap };
      const fn = ctx.data;
      if (this._def.returns instanceof ZodPromise) {
        const me = this;
        return OK(async function(...args) {
          const error = new ZodError([]);
          const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
            error.addIssue(makeArgsIssue(args, e));
            throw error;
          });
          const result = await Reflect.apply(fn, this, parsedArgs);
          const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
            error.addIssue(makeReturnsIssue(result, e));
            throw error;
          });
          return parsedReturns;
        });
      } else {
        const me = this;
        return OK(function(...args) {
          const parsedArgs = me._def.args.safeParse(args, params);
          if (!parsedArgs.success) {
            throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
          }
          const result = Reflect.apply(fn, this, parsedArgs.data);
          const parsedReturns = me._def.returns.safeParse(result, params);
          if (!parsedReturns.success) {
            throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
          }
          return parsedReturns.data;
        });
      }
    }
    parameters() {
      return this._def.args;
    }
    returnType() {
      return this._def.returns;
    }
    args(...items) {
      return new _ZodFunction({
        ...this._def,
        args: ZodTuple.create(items).rest(ZodUnknown.create())
      });
    }
    returns(returnType) {
      return new _ZodFunction({
        ...this._def,
        returns: returnType
      });
    }
    implement(func) {
      const validatedFunc = this.parse(func);
      return validatedFunc;
    }
    strictImplement(func) {
      const validatedFunc = this.parse(func);
      return validatedFunc;
    }
    static create(args, returns, params) {
      return new _ZodFunction({
        args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
        returns: returns || ZodUnknown.create(),
        typeName: ZodFirstPartyTypeKind.ZodFunction,
        ...processCreateParams(params)
      });
    }
  };
  var ZodLazy = class extends ZodType {
    get schema() {
      return this._def.getter();
    }
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const lazySchema = this._def.getter();
      return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
    }
  };
  ZodLazy.create = (getter, params) => {
    return new ZodLazy({
      getter,
      typeName: ZodFirstPartyTypeKind.ZodLazy,
      ...processCreateParams(params)
    });
  };
  var ZodLiteral = class extends ZodType {
    _parse(input) {
      if (input.data !== this._def.value) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          received: ctx.data,
          code: ZodIssueCode.invalid_literal,
          expected: this._def.value
        });
        return INVALID;
      }
      return { status: "valid", value: input.data };
    }
    get value() {
      return this._def.value;
    }
  };
  ZodLiteral.create = (value3, params) => {
    return new ZodLiteral({
      value: value3,
      typeName: ZodFirstPartyTypeKind.ZodLiteral,
      ...processCreateParams(params)
    });
  };
  function createZodEnum(values, params) {
    return new ZodEnum({
      values,
      typeName: ZodFirstPartyTypeKind.ZodEnum,
      ...processCreateParams(params)
    });
  }
  var ZodEnum = class _ZodEnum extends ZodType {
    _parse(input) {
      if (typeof input.data !== "string") {
        const ctx = this._getOrReturnCtx(input);
        const expectedValues = this._def.values;
        addIssueToContext(ctx, {
          expected: util.joinValues(expectedValues),
          received: ctx.parsedType,
          code: ZodIssueCode.invalid_type
        });
        return INVALID;
      }
      if (!this._cache) {
        this._cache = new Set(this._def.values);
      }
      if (!this._cache.has(input.data)) {
        const ctx = this._getOrReturnCtx(input);
        const expectedValues = this._def.values;
        addIssueToContext(ctx, {
          received: ctx.data,
          code: ZodIssueCode.invalid_enum_value,
          options: expectedValues
        });
        return INVALID;
      }
      return OK(input.data);
    }
    get options() {
      return this._def.values;
    }
    get enum() {
      const enumValues = {};
      for (const val of this._def.values) {
        enumValues[val] = val;
      }
      return enumValues;
    }
    get Values() {
      const enumValues = {};
      for (const val of this._def.values) {
        enumValues[val] = val;
      }
      return enumValues;
    }
    get Enum() {
      const enumValues = {};
      for (const val of this._def.values) {
        enumValues[val] = val;
      }
      return enumValues;
    }
    extract(values, newDef = this._def) {
      return _ZodEnum.create(values, {
        ...this._def,
        ...newDef
      });
    }
    exclude(values, newDef = this._def) {
      return _ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
        ...this._def,
        ...newDef
      });
    }
  };
  ZodEnum.create = createZodEnum;
  var ZodNativeEnum = class extends ZodType {
    _parse(input) {
      const nativeEnumValues = util.getValidEnumValues(this._def.values);
      const ctx = this._getOrReturnCtx(input);
      if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
        const expectedValues = util.objectValues(nativeEnumValues);
        addIssueToContext(ctx, {
          expected: util.joinValues(expectedValues),
          received: ctx.parsedType,
          code: ZodIssueCode.invalid_type
        });
        return INVALID;
      }
      if (!this._cache) {
        this._cache = new Set(util.getValidEnumValues(this._def.values));
      }
      if (!this._cache.has(input.data)) {
        const expectedValues = util.objectValues(nativeEnumValues);
        addIssueToContext(ctx, {
          received: ctx.data,
          code: ZodIssueCode.invalid_enum_value,
          options: expectedValues
        });
        return INVALID;
      }
      return OK(input.data);
    }
    get enum() {
      return this._def.values;
    }
  };
  ZodNativeEnum.create = (values, params) => {
    return new ZodNativeEnum({
      values,
      typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
      ...processCreateParams(params)
    });
  };
  var ZodPromise = class extends ZodType {
    unwrap() {
      return this._def.type;
    }
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.promise,
          received: ctx.parsedType
        });
        return INVALID;
      }
      const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
      return OK(promisified.then((data) => {
        return this._def.type.parseAsync(data, {
          path: ctx.path,
          errorMap: ctx.common.contextualErrorMap
        });
      }));
    }
  };
  ZodPromise.create = (schema2, params) => {
    return new ZodPromise({
      type: schema2,
      typeName: ZodFirstPartyTypeKind.ZodPromise,
      ...processCreateParams(params)
    });
  };
  var ZodEffects = class extends ZodType {
    innerType() {
      return this._def.schema;
    }
    sourceType() {
      return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
    }
    _parse(input) {
      const { status: status3, ctx } = this._processInputParams(input);
      const effect2 = this._def.effect || null;
      const checkCtx = {
        addIssue: (arg) => {
          addIssueToContext(ctx, arg);
          if (arg.fatal) {
            status3.abort();
          } else {
            status3.dirty();
          }
        },
        get path() {
          return ctx.path;
        }
      };
      checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
      if (effect2.type === "preprocess") {
        const processed = effect2.transform(ctx.data, checkCtx);
        if (ctx.common.async) {
          return Promise.resolve(processed).then(async (processed2) => {
            if (status3.value === "aborted")
              return INVALID;
            const result = await this._def.schema._parseAsync({
              data: processed2,
              path: ctx.path,
              parent: ctx
            });
            if (result.status === "aborted")
              return INVALID;
            if (result.status === "dirty")
              return DIRTY(result.value);
            if (status3.value === "dirty")
              return DIRTY(result.value);
            return result;
          });
        } else {
          if (status3.value === "aborted")
            return INVALID;
          const result = this._def.schema._parseSync({
            data: processed,
            path: ctx.path,
            parent: ctx
          });
          if (result.status === "aborted")
            return INVALID;
          if (result.status === "dirty")
            return DIRTY(result.value);
          if (status3.value === "dirty")
            return DIRTY(result.value);
          return result;
        }
      }
      if (effect2.type === "refinement") {
        const executeRefinement = (acc) => {
          const result = effect2.refinement(acc, checkCtx);
          if (ctx.common.async) {
            return Promise.resolve(result);
          }
          if (result instanceof Promise) {
            throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
          }
          return acc;
        };
        if (ctx.common.async === false) {
          const inner = this._def.schema._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (inner.status === "aborted")
            return INVALID;
          if (inner.status === "dirty")
            status3.dirty();
          executeRefinement(inner.value);
          return { status: status3.value, value: inner.value };
        } else {
          return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
            if (inner.status === "aborted")
              return INVALID;
            if (inner.status === "dirty")
              status3.dirty();
            return executeRefinement(inner.value).then(() => {
              return { status: status3.value, value: inner.value };
            });
          });
        }
      }
      if (effect2.type === "transform") {
        if (ctx.common.async === false) {
          const base2 = this._def.schema._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (!isValid(base2))
            return INVALID;
          const result = effect2.transform(base2.value, checkCtx);
          if (result instanceof Promise) {
            throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
          }
          return { status: status3.value, value: result };
        } else {
          return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base2) => {
            if (!isValid(base2))
              return INVALID;
            return Promise.resolve(effect2.transform(base2.value, checkCtx)).then((result) => ({
              status: status3.value,
              value: result
            }));
          });
        }
      }
      util.assertNever(effect2);
    }
  };
  ZodEffects.create = (schema2, effect2, params) => {
    return new ZodEffects({
      schema: schema2,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: effect2,
      ...processCreateParams(params)
    });
  };
  ZodEffects.createWithPreprocess = (preprocess, schema2, params) => {
    return new ZodEffects({
      schema: schema2,
      effect: { type: "preprocess", transform: preprocess },
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      ...processCreateParams(params)
    });
  };
  var ZodOptional = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType === ZodParsedType.undefined) {
        return OK(void 0);
      }
      return this._def.innerType._parse(input);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
  ZodOptional.create = (type2, params) => {
    return new ZodOptional({
      innerType: type2,
      typeName: ZodFirstPartyTypeKind.ZodOptional,
      ...processCreateParams(params)
    });
  };
  var ZodNullable = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType === ZodParsedType.null) {
        return OK(null);
      }
      return this._def.innerType._parse(input);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
  ZodNullable.create = (type2, params) => {
    return new ZodNullable({
      innerType: type2,
      typeName: ZodFirstPartyTypeKind.ZodNullable,
      ...processCreateParams(params)
    });
  };
  var ZodDefault = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      let data = ctx.data;
      if (ctx.parsedType === ZodParsedType.undefined) {
        data = this._def.defaultValue();
      }
      return this._def.innerType._parse({
        data,
        path: ctx.path,
        parent: ctx
      });
    }
    removeDefault() {
      return this._def.innerType;
    }
  };
  ZodDefault.create = (type2, params) => {
    return new ZodDefault({
      innerType: type2,
      typeName: ZodFirstPartyTypeKind.ZodDefault,
      defaultValue: typeof params.default === "function" ? params.default : () => params.default,
      ...processCreateParams(params)
    });
  };
  var ZodCatch = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const newCtx = {
        ...ctx,
        common: {
          ...ctx.common,
          issues: []
        }
      };
      const result = this._def.innerType._parse({
        data: newCtx.data,
        path: newCtx.path,
        parent: {
          ...newCtx
        }
      });
      if (isAsync(result)) {
        return result.then((result2) => {
          return {
            status: "valid",
            value: result2.status === "valid" ? result2.value : this._def.catchValue({
              get error() {
                return new ZodError(newCtx.common.issues);
              },
              input: newCtx.data
            })
          };
        });
      } else {
        return {
          status: "valid",
          value: result.status === "valid" ? result.value : this._def.catchValue({
            get error() {
              return new ZodError(newCtx.common.issues);
            },
            input: newCtx.data
          })
        };
      }
    }
    removeCatch() {
      return this._def.innerType;
    }
  };
  ZodCatch.create = (type2, params) => {
    return new ZodCatch({
      innerType: type2,
      typeName: ZodFirstPartyTypeKind.ZodCatch,
      catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
      ...processCreateParams(params)
    });
  };
  var ZodNaN = class extends ZodType {
    _parse(input) {
      const parsedType = this._getType(input);
      if (parsedType !== ZodParsedType.nan) {
        const ctx = this._getOrReturnCtx(input);
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_type,
          expected: ZodParsedType.nan,
          received: ctx.parsedType
        });
        return INVALID;
      }
      return { status: "valid", value: input.data };
    }
  };
  ZodNaN.create = (params) => {
    return new ZodNaN({
      typeName: ZodFirstPartyTypeKind.ZodNaN,
      ...processCreateParams(params)
    });
  };
  var BRAND = Symbol("zod_brand");
  var ZodBranded = class extends ZodType {
    _parse(input) {
      const { ctx } = this._processInputParams(input);
      const data = ctx.data;
      return this._def.type._parse({
        data,
        path: ctx.path,
        parent: ctx
      });
    }
    unwrap() {
      return this._def.type;
    }
  };
  var ZodPipeline = class _ZodPipeline extends ZodType {
    _parse(input) {
      const { status: status3, ctx } = this._processInputParams(input);
      if (ctx.common.async) {
        const handleAsync = async () => {
          const inResult = await this._def.in._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: ctx
          });
          if (inResult.status === "aborted")
            return INVALID;
          if (inResult.status === "dirty") {
            status3.dirty();
            return DIRTY(inResult.value);
          } else {
            return this._def.out._parseAsync({
              data: inResult.value,
              path: ctx.path,
              parent: ctx
            });
          }
        };
        return handleAsync();
      } else {
        const inResult = this._def.in._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inResult.status === "aborted")
          return INVALID;
        if (inResult.status === "dirty") {
          status3.dirty();
          return {
            status: "dirty",
            value: inResult.value
          };
        } else {
          return this._def.out._parseSync({
            data: inResult.value,
            path: ctx.path,
            parent: ctx
          });
        }
      }
    }
    static create(a, b) {
      return new _ZodPipeline({
        in: a,
        out: b,
        typeName: ZodFirstPartyTypeKind.ZodPipeline
      });
    }
  };
  var ZodReadonly = class extends ZodType {
    _parse(input) {
      const result = this._def.innerType._parse(input);
      const freeze = (data) => {
        if (isValid(data)) {
          data.value = Object.freeze(data.value);
        }
        return data;
      };
      return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
    }
    unwrap() {
      return this._def.innerType;
    }
  };
  ZodReadonly.create = (type2, params) => {
    return new ZodReadonly({
      innerType: type2,
      typeName: ZodFirstPartyTypeKind.ZodReadonly,
      ...processCreateParams(params)
    });
  };
  function cleanParams(params, data) {
    const p = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
    const p2 = typeof p === "string" ? { message: p } : p;
    return p2;
  }
  function custom(check2, _params = {}, fatal) {
    if (check2)
      return ZodAny.create().superRefine((data, ctx) => {
        const r = check2(data);
        if (r instanceof Promise) {
          return r.then((r2) => {
            if (!r2) {
              const params = cleanParams(_params, data);
              const _fatal = params.fatal ?? fatal ?? true;
              ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
            }
          });
        }
        if (!r) {
          const params = cleanParams(_params, data);
          const _fatal = params.fatal ?? fatal ?? true;
          ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
        }
        return;
      });
    return ZodAny.create();
  }
  var late = {
    object: ZodObject.lazycreate
  };
  var ZodFirstPartyTypeKind;
  (function(ZodFirstPartyTypeKind2) {
    ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
    ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
    ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
    ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
    ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
    ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
    ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
    ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
    ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
    ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
    ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
    ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
    ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
    ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
    ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
    ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
    ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
    ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
    ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
    ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
    ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
    ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
    ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
    ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
    ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
    ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
    ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
    ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
    ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
    ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
    ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
    ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
    ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
    ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
    ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
    ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
  })(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
  var instanceOfType = (cls, params = {
    message: `Input not instance of ${cls.name}`
  }) => custom((data) => data instanceof cls, params);
  var stringType = ZodString.create;
  var numberType = ZodNumber.create;
  var nanType = ZodNaN.create;
  var bigIntType = ZodBigInt.create;
  var booleanType = ZodBoolean.create;
  var dateType = ZodDate.create;
  var symbolType = ZodSymbol.create;
  var undefinedType = ZodUndefined.create;
  var nullType = ZodNull.create;
  var anyType = ZodAny.create;
  var unknownType = ZodUnknown.create;
  var neverType = ZodNever.create;
  var voidType = ZodVoid.create;
  var arrayType = ZodArray.create;
  var objectType = ZodObject.create;
  var strictObjectType = ZodObject.strictCreate;
  var unionType = ZodUnion.create;
  var discriminatedUnionType = ZodDiscriminatedUnion.create;
  var intersectionType = ZodIntersection.create;
  var tupleType = ZodTuple.create;
  var recordType = ZodRecord.create;
  var mapType = ZodMap.create;
  var setType = ZodSet.create;
  var functionType = ZodFunction.create;
  var lazyType = ZodLazy.create;
  var literalType = ZodLiteral.create;
  var enumType = ZodEnum.create;
  var nativeEnumType = ZodNativeEnum.create;
  var promiseType = ZodPromise.create;
  var effectsType = ZodEffects.create;
  var optionalType = ZodOptional.create;
  var nullableType = ZodNullable.create;
  var preprocessType = ZodEffects.createWithPreprocess;
  var pipelineType = ZodPipeline.create;
  var ostring = () => stringType().optional();
  var onumber = () => numberType().optional();
  var oboolean = () => booleanType().optional();
  var coerce = {
    string: ((arg) => ZodString.create({ ...arg, coerce: true })),
    number: ((arg) => ZodNumber.create({ ...arg, coerce: true })),
    boolean: ((arg) => ZodBoolean.create({
      ...arg,
      coerce: true
    })),
    bigint: ((arg) => ZodBigInt.create({ ...arg, coerce: true })),
    date: ((arg) => ZodDate.create({ ...arg, coerce: true }))
  };
  var NEVER = INVALID;

  // src/project/dossier.ts
  var templates = {
    character: {
      title: "\u4EBA\u7269",
      code: "CHR",
      core: ["\u6027\u522B", "\u8EAB\u4EFD"],
      suggest: ["\u5E74\u9F84", "\u5916\u8C8C", "\u52A8\u673A", "\u8BF4\u8BDD\u65B9\u5F0F"]
    },
    faction: { title: "\u52BF\u529B", code: "ORG", core: ["\u6027\u8D28", "\u76EE\u6807"], suggest: ["\u6D3B\u52A8\u8303\u56F4", "\u8D44\u6E90", "\u7EC4\u7EC7\u7ED3\u6784"] },
    location: { title: "\u5730\u70B9", code: "LOC", core: ["\u7C7B\u578B", "\u65B9\u4F4D"], suggest: ["\u73AF\u5883", "\u8FDB\u5165\u6761\u4EF6", "\u5730\u6807"] },
    object: { title: "\u7269\u54C1", code: "OBJ", core: ["\u7C7B\u522B", "\u7528\u9014"], suggest: ["\u6750\u8D28", "\u6765\u5386", "\u4F7F\u7528\u9650\u5236"] },
    thread: { title: "\u6545\u4E8B\u7EBF", code: "ARC", core: ["\u6838\u5FC3\u95EE\u9898", "\u9636\u6BB5"], suggest: ["\u8D77\u70B9", "\u51B2\u7A81", "\u6536\u675F\u6761\u4EF6"] },
    lore: { title: "\u4E16\u754C\u89C2", code: "LAW", core: ["\u8303\u56F4", "\u5185\u5BB9"], suggest: ["\u4EE3\u4EF7", "\u4F8B\u5916", "\u4F9D\u636E"] }
  };
  var entityRef = /^(character|location|object|faction|thread|lore):.+$/s;
  var kinds = Object.keys(templates);
  var unknownField = "\u5F85\u5B9A";
  var fieldLimit = 32;
  var validField = (key2) => !!key2 && key2 === key2.trim() && key2.length <= 40 && !/[\u0000-\u001f\u007f]/.test(key2) && ![
    "__proto__",
    "constructor",
    "prototype",
    "\u540D\u79F0",
    "\u59D3\u540D",
    "\u522B\u540D",
    "\u7B80\u4ECB",
    "name",
    "summary",
    "aliases",
    "id",
    "kind"
  ].includes(key2);
  function profileFor(kind, fields5) {
    return {
      ...Object.fromEntries(templates[kind].core.map((key2) => [key2, unknownField])),
      ...fields5
    };
  }
  var profileGuide = "\u5B9E\u4F53\u7528 entity.put \u7684 item {kind,id,name,profile,aliases?,summary?}\u3002profile \u9010\u9879\u586B\u57FA\u7840\u5B57\u6BB5\uFF0C" + kinds.map((k) => k + " \u7528" + templates[k].core.join("\u3001")).join("\uFF0C") + '\u3002\u672A\u77E5\u586B\u201C\u5F85\u5B9A\u201D\uFF0C\u975E\u9002\u7528\u586B\u201C\u4E0D\u9002\u7528\u201D\uFF0C\u52FF\u6309\u59D3\u540D\u731C\u6027\u522B\u3002\u6269\u5C55\u5B57\u6BB5\u76F4\u63A5\u52A0\u5728 profile \u5185\uFF0C\u4F18\u5148\u6CBF\u7528\u540C\u4E66\u540C\u7C7B\u5B57\u6BB5\u540D\u548C\u7C7B\u578B\uFF0C\u89C1 world_read() \u7684 profileFields\u3002\u4F8B {op:"entity.put",item:{kind:"character",id:"lin",name:"\u6797\u5C9A",profile:{\u6027\u522B:"\u5973",\u8EAB\u4EFD:"\u9886\u822A\u5458",\u547C\u53F7:"\u5357\u98CE"}}}\u3002';

  // src/project/model.ts
  var id = external_exports.string().trim().min(1).max(200);
  var time = external_exports.number().int().min(0).max(1e6);
  var value = external_exports.union([external_exports.string(), external_exports.boolean(), external_exports.number().finite()]);
  var field = external_exports.string().refine(validField, "\u6863\u6848\u5B57\u6BB5\u540D\u987B\u4E3A 1\u201340 \u5B57\uFF0C\u4E0D\u80FD\u6709\u9996\u5C3E\u7A7A\u683C\u6216\u4E0E\u540D\u79F0\u3001\u522B\u540D\u3001\u7B80\u4ECB\u91CD\u590D");
  var fieldValue = external_exports.union([
    external_exports.string().trim().min(1, "\u672A\u77E5\u8BF7\u586B\u201C\u5F85\u5B9A\u201D").max(800),
    external_exports.boolean(),
    external_exports.number().finite()
  ]);
  var profilePatch = external_exports.record(field, fieldValue.nullable()).refine((v) => Object.keys(v).length > 0 && Object.keys(v).length <= fieldLimit, "\u6BCF\u6B21\u4FEE\u6539 1\u201332 \u4E2A\u6863\u6848\u5B57\u6BB5");
  var entity = external_exports.object({
    id,
    kind: external_exports.enum(["character", "location", "object", "faction", "thread", "lore"]),
    name: id,
    aliases: external_exports.array(id).optional(),
    summary: external_exports.string().optional(),
    // Omitted only in pre-dossier payloads. An explicit profile is always complete.
    profile: external_exports.record(field, fieldValue).refine((v) => Object.keys(v).length <= fieldLimit, "\u6BCF\u4EFD\u6863\u6848\u6700\u591A 32 \u4E2A\u5B57\u6BB5").optional()
  }).strict().superRefine((item, ctx) => {
    if (!item.profile) return;
    for (const key2 of templates[item.kind].core) {
      if (typeof item.profile[key2] !== "string")
        ctx.addIssue({
          code: "custom",
          path: ["profile", key2],
          message: templates[item.kind].title + "\u300C" + key2 + "\u300D\u5FC5\u586B\uFF0C\u8BF7\u7528\u6587\u5B57\uFF0C\u672A\u77E5\u586B\u201C\u5F85\u5B9A\u201D\u6216\u201C\u4E0D\u9002\u7528\u201D"
        });
    }
  });
  var facts = external_exports.record(id, value);
  var party = external_exports.string().max(210).regex(entityRef);
  var relation = external_exports.object({
    id,
    from: party,
    to: party,
    label: id,
    membership: external_exports.boolean().optional(),
    event: id.optional(),
    ended: external_exports.boolean().optional()
  }).strict();
  var fragment = external_exports.object({
    track: id,
    title: id,
    detail: external_exports.string(),
    relation: external_exports.tuple([id, id, id]).optional(),
    origin: id.optional(),
    offstage: external_exports.boolean().optional()
  }).strict();
  var messages = external_exports.array(
    external_exports.object({
      to: id,
      via: id,
      memory: external_exports.object({
        note: external_exports.string().trim().min(1),
        attitude: external_exports.object({ person: id, aspects: facts.refine((a) => Object.keys(a).length > 0) }).strict().optional(),
        trust: external_exports.object({ person: id, delta: external_exports.number().int().min(-100).max(100) }).strict().optional()
      }).strict().optional(),
      delay: time.optional(),
      believes: facts.optional(),
      fragment: fragment.optional()
    }).strict()
  ).optional();
  var effect = { messages, sets: facts.optional() };
  var consume = external_exports.record(id, time.positive()).optional();
  var shared = {
    produce: consume,
    interruptWhen: facts.optional(),
    consume,
    duration: time.positive().optional(),
    id,
    actor: id.optional(),
    needs: facts.optional(),
    uses: external_exports.array(id).optional(),
    fragment: fragment.optional(),
    onFailure: external_exports.object(effect).strict().optional(),
    ...effect
  };
  var timing = { at: time, priority: external_exports.number().int().optional(), until: time.optional() };
  var action = external_exports.object({
    ...shared,
    ...timing,
    response: external_exports.object({
      source: external_exports.string().min(1).max(1200),
      via: id,
      delivered: time,
      index: external_exports.number().int().nonnegative().optional(),
      reason: external_exports.string().trim().min(1).max(600)
    }).strict().optional(),
    goal: id.optional(),
    choice: id.optional(),
    expects: facts.optional(),
    after: external_exports.array(id).optional()
  }).strict();
  var trust = external_exports.object({ person: id, min: external_exports.number().int().min(-100).max(100) }).strict().optional();
  var commitment = external_exports.object({
    thread: id,
    milestones: external_exports.array(facts.refine((v) => Object.keys(v).length > 0, "\u9636\u6BB5\u76EE\u6807\u4E0D\u80FD\u4E3A\u7A7A")).max(12),
    withdrawVia: id.optional()
  }).strict().optional();
  var compiledActions = external_exports.array(
    action.extend({
      repeat: external_exports.object({ every: time.positive(), end: time.optional() }).strict().optional(),
      hold: external_exports.object({ until: time, release: id }).strict().optional(),
      policy: external_exports.object({
        target: facts.optional(),
        commitment,
        gains: external_exports.record(id, time),
        fears: external_exports.record(id, time),
        veto: id.optional(),
        trust,
        notice: id.optional()
      }).strict().optional(),
      reaction: external_exports.discriminatedUnion("kind", [
        external_exports.object({
          kind: external_exports.literal("forward"),
          key: id,
          via: id,
          channel: id,
          delay: time,
          to: external_exports.array(id).min(1).max(200),
          trust
        }).strict(),
        external_exports.object({
          kind: external_exports.literal("verify"),
          key: id,
          via: id,
          source: id,
          reward: time.positive().max(100),
          penalty: time.positive().max(100)
        }).strict()
      ]).optional()
    })
  ).max(5e3);
  var signal = external_exports.object({ via: id, believes: facts.optional() }).strict().optional();
  var rule = external_exports.object({ ...shared, actor: id, needs: facts, sets: facts, trust, cost: time.positive().optional() }).strict();
  var goal = external_exports.object({
    ...timing,
    id,
    actor: id,
    target: facts,
    until: time,
    motive: external_exports.object({ id, stage: external_exports.number().int().min(1).max(100), thread: id }).strict().optional(),
    paused: external_exports.boolean().optional(),
    trigger: signal,
    withdraw: signal,
    trust
  }).strict();
  var passage = external_exports.object({ id, version: id, text: external_exports.string(), event: id, reveals: external_exports.array(id), chapter: id.optional() }).strict();
  var anchor = external_exports.object({ passage: id, version: id, quote: external_exports.string().min(1) }).strict();
  var promise = external_exports.object({
    id: id.optional(),
    question: id,
    seed: anchor,
    evidence: external_exports.array(anchor.nullable()),
    payoff: anchor.optional(),
    earliest: time,
    due: time
  }).strict().refine((p) => p.earliest <= p.due, "\u56DE\u6536\u7A97\u53E3\u65E0\u6548");
  var storyAnchor = external_exports.object({
    id,
    title: id,
    strength: external_exports.enum(["locked", "guided", "preferred", "exploratory"]).default("guided"),
    origin: external_exports.enum(["author", "suggestion", "source"]).default("suggestion"),
    tracks: external_exports.array(id).max(32).optional(),
    after: id.optional(),
    condition: external_exports.discriminatedUnion("kind", [
      external_exports.object({
        kind: external_exports.literal("event"),
        event: id.optional(),
        actor: id.optional(),
        sets: facts.optional(),
        from: time.default(0),
        before: time,
        forbid: external_exports.boolean().optional()
      }).strict(),
      external_exports.object({ kind: external_exports.literal("fact"), key: id, equals: value, at: time }).strict(),
      external_exports.object({ kind: external_exports.literal("belief"), actor: id, key: id, equals: value, at: time }).strict()
    ])
  }).strict().refine(
    ({ condition: c }) => c.kind !== "event" || c.from < c.before && !!(c.event || c.actor || Object.keys(c.sets ?? {}).length),
    "\u4E8B\u4EF6\u951A\u70B9\u9700\u8981\u975E\u7A7A\u65F6\u95F4\u7A97\u53CA\u5339\u914D\u6761\u4EF6"
  );
  var schema = external_exports.object({
    world: id,
    branch: id,
    storyAnchors: external_exports.array(storyAnchor).max(128).refine((list3) => new Set(list3.map((a) => a.id)).size === list3.length, "\u951A\u70B9 ID \u91CD\u590D").optional(),
    horizon: time,
    relations: external_exports.array(relation).max(5e3).optional(),
    extensions: external_exports.record(external_exports.string().regex(/^[a-z][a-z0-9.-]*$/), external_exports.object({ version: id, data: external_exports.unknown() }).strict()).optional(),
    entities: external_exports.array(entity).optional(),
    domains: external_exports.record(id, external_exports.array(value).min(1)),
    actions: external_exports.array(action).max(5e3),
    goals: external_exports.array(goal).max(100),
    rules: external_exports.array(rule).max(200),
    passages: external_exports.array(passage),
    promises: external_exports.array(promise),
    assets: external_exports.array(
      external_exports.object({
        name: id,
        kind: external_exports.enum(["image", "audio", "video", "model3d", "other"]),
        target: id,
        mediaId: id.optional(),
        revision: time.positive().optional(),
        links: external_exports.array(
          external_exports.object({
            kind: external_exports.enum([
              "passage",
              "event",
              "person",
              "character",
              "faction",
              "location",
              "object",
              "lore",
              "thread",
              "chapter",
              "other"
            ]),
            id,
            version: id.optional()
          }).strict()
        ).optional(),
        uri: external_exports.string().min(1),
        credit: external_exports.string()
      }).strict()
    ).default([])
  }).strict();
  var assetId = (item, index) => (item.mediaId ?? "@" + index) + "@" + (item.revision ?? 1);
  function blank(world) {
    return {
      world,
      branch: "\u4E3B\u7EBF",
      horizon: 0,
      domains: {},
      actions: [],
      goals: [],
      rules: [],
      passages: [],
      promises: [],
      assets: []
    };
  }

  // src/engine/model.ts
  function tick(n) {
    if (!Number.isSafeInteger(n) || n < 0) throw Error("Invalid tick " + n);
    return n;
  }
  function disclose(f) {
    const { title: title2, detail, track, relation: relation2 } = f;
    return {
      title: title2,
      detail,
      track,
      ...relation2 ? { relation: [...relation2] } : {}
    };
  }

  // src/engine/occupation.ts
  function validateWorkload(a, world) {
    if (a.duration !== void 0) {
      if (!a.actor || a.hold || a.reaction || a.policy || !tick(a.duration))
        throw Error("Invalid duration " + a.id);
      tick(a.at + a.duration);
    }
    if (a.hold) {
      const end = world.actions.find((b) => b.id === a.hold.release);
      if (!a.actor || !end || end.actor !== a.actor || !end.after?.includes(a.id) || end.at !== a.hold.until || end.at <= a.at || a.until !== a.at)
        throw Error("Invalid reservation " + a.id);
    }
    if (a.interruptWhen && (!a.duration || !Object.keys(a.interruptWhen).length))
      throw Error("Interruption requires a duration and conditions");
    for (const k of Object.keys(a.produce ?? {}))
      if (Object.hasOwn(a.consume ?? {}, k)) throw Error("Overlapping input and output " + k);
    for (const [key2, n] of [...Object.entries(a.consume ?? {}), ...Object.entries(a.produce ?? {})]) {
      const domain = world.domains[key2];
      if (!a.actor && Object.hasOwn(a.consume ?? {}, key2) || !Number.isSafeInteger(n) || n <= 0 || !Object.hasOwn(world.domains, key2) || !domain.length || domain.some((v) => typeof v !== "number" || !Number.isSafeInteger(v) || v < 0) || Object.hasOwn(a.sets ?? {}, key2))
        throw Error(
          (Object.hasOwn(a.consume ?? {}, key2) ? "Invalid consumption " : "Invalid production ") + key2
        );
    }
  }
  function charge(a, reality, world, issues, sources) {
    const entries = [];
    for (const [key2, amount] of [...Object.entries(a.consume ?? {}), ...Object.entries(a.produce ?? {})]) {
      const fact = reality.get(key2);
      if (!fact) {
        issues.push({ kind: "unknown", key: key2, expected: amount });
        continue;
      }
      sources.push(fact.source);
      const left = Number(fact.value) + (Object.hasOwn(a.produce ?? {}, key2) ? amount : -amount);
      if (left < 0 || !world.domains[key2].includes(left)) {
        issues.push({ kind: "mismatch", key: key2, expected: amount, actual: fact.value, source: fact.source });
      } else entries.push([key2, left]);
    }
    return {
      debit: Object.fromEntries(entries.filter(([key2]) => Object.hasOwn(a.consume ?? {}, key2))),
      credit: Object.fromEntries(entries.filter(([key2]) => Object.hasOwn(a.produce ?? {}, key2)))
    };
  }
  function occupations(events, at) {
    const stopped = new Map(
      events.filter((e) => e.at <= at && e.issues.some((i) => i.kind === "interrupted")).map((e) => [e.id, e.at])
    );
    return events.flatMap((e) => {
      if (!e.occupation || e.at > at || e.occupation.until < at) return [];
      const end = stopped.get(e.occupation.release);
      if (end === void 0) return [e];
      return end < at ? [] : [{ ...e, occupation: { ...e.occupation, until: end } }];
    });
  }
  function interruption(when, reality) {
    if (!when) return [];
    const matches2 = [];
    for (const [key2, value3] of Object.entries(when)) {
      const fact = reality.get(key2);
      if (!fact || fact.value !== value3) return [];
      matches2.push({ kind: "interrupted", key: key2, actual: value3, source: fact.source });
    }
    return matches2;
  }
  function settle(run, at, active2, reality) {
    const results = [];
    if (!run.pending) return results;
    const conditions = new Map(active2.map((e) => [e.occupation.release, e.occupation.interruptWhen]));
    run.pending = run.pending.filter((done) => {
      const issues = interruption(conditions.get(done.id), reality);
      if (issues.length) {
        const failed = {
          ...done,
          at,
          status: "failed",
          issues,
          sets: {},
          messages: [],
          causes: [.../* @__PURE__ */ new Set([...done.causes, ...issues.map((i) => i.source)])]
        };
        if (failed.decision?.pursuit) failed.decision.pursuit.completed = false;
        delete failed.produced;
        delete failed.fragment;
        results.push(failed);
      } else if (done.at === at) results.push(done);
      else return true;
      return false;
    });
    if (!run.pending.length) delete run.pending;
    return results;
  }
  function startWork(run, a, event, debit) {
    if (event.status !== "success") return event;
    if (a.consume) {
      event.spent = { ...a.consume };
      if (a.id.startsWith("@plan/")) event.messages.unshift({ to: a.actor, via: "\u9886\u7528", believes: debit });
    }
    if (!a.duration) {
      if (a.consume) event.sets = { ...event.sets, ...debit };
      if (a.hold)
        event.occupation = {
          ...a.hold,
          resources: [.../* @__PURE__ */ new Set([...a.uses ?? [], ...Object.keys(a.sets ?? {})])]
        };
      return event;
    }
    const at = tick(event.at + a.duration);
    const id2 = "@start/" + event.id;
    const resources = [.../* @__PURE__ */ new Set([...a.uses ?? [], ...Object.keys(event.sets)])];
    const messages2 = a.consume && a.id.startsWith("@plan/") ? event.messages.splice(0, 1) : [];
    const done = { ...event, at, causes: [id2] };
    delete done.spent;
    (run.pending ??= []).push(done);
    const title2 = a.fragment?.title ?? a.decision?.rule ?? a.id;
    return {
      id: id2,
      ...event.routine && { routine: event.routine },
      at: event.at,
      actor: a.actor,
      status: "success",
      ...a.choice && { choice: a.choice },
      occupation: {
        until: at,
        release: event.id,
        resources,
        ...a.interruptWhen && { interruptWhen: a.interruptWhen }
      },
      ...a.consume && { spent: { ...a.consume } },
      sets: debit,
      messages: messages2,
      issues: [],
      causes: event.causes,
      informedBy: event.informedBy,
      fragment: {
        track: a.fragment?.track ?? "\u884C\u52A8",
        title: "\u5F00\u59CB" + title2,
        detail: a.actor + " \xB7 \u9884\u8BA1 T" + at + " \u5B8C\u6210"
      }
    };
  }

  // src/engine/history.ts
  function history(log, revision = log.events.length) {
    tick(revision);
    if (revision > log.events.length) throw Error("Unknown revision");
    if (revision && revision < log.events.length && log.events[revision].at === log.events[revision - 1].at)
      throw Error("Partial tick");
    const intervals = [];
    const active2 = /* @__PURE__ */ new Map();
    const seen2 = /* @__PURE__ */ new Map();
    let last = -1;
    for (let i = 0; i < revision; i++) {
      const e = log.events[i];
      if (seen2.has(e.id) || tick(e.at) < last || e.at > log.through) throw Error("Invalid log order");
      for (const parent of [...e.causes, ...e.informedBy]) {
        if ((seen2.get(parent) ?? Infinity) >= e.at) throw Error("Invalid predecessor " + parent);
      }
      last = e.at;
      seen2.set(e.id, e.at);
      for (const [key2, value3] of Object.entries(e.sets)) {
        const prior = active2.get(key2);
        if (prior?.from === e.at) throw Error("Conflicting writes " + key2);
        if (prior) prior.to = e.at;
        const interval = { key: key2, value: value3, from: e.at, to: null, source: e.id, revision: i + 1 };
        active2.set(key2, interval);
        intervals.push(interval);
      }
    }
    const boundary = /* @__PURE__ */ new Map();
    for (let i = 0; i < revision; i++) boundary.set(log.events[i].at, i + 1);
    for (const record of intervals) record.revision = boundary.get(record.from);
    return intervals;
  }
  function snapshot(log, at = log.through, revision = log.events.length) {
    if (tick(at) > log.through) throw Error("Outside simulated time");
    return new Map(
      history(log, revision).filter((i) => i.from <= at && (i.to === null || at < i.to)).map(({ key: key2, value: value3, source }) => [key2, { key: key2, value: value3, source }])
    );
  }
  function received(events, actor, at) {
    return events.flatMap(
      (e) => e.messages.flatMap((m) => {
        const delivered = e.at + (m.delay ?? 0);
        return m.to === actor && delivered <= at ? [{ delivered, source: e.id, message: m }] : [];
      })
    ).sort((a, b) => a.delivered - b.delivered);
  }
  function beliefs(events, actor, at) {
    return reportBeliefs(received(events, actor, at));
  }
  function reportBeliefs(reports) {
    const current2 = /* @__PURE__ */ new Map();
    const times = /* @__PURE__ */ new Map();
    for (const { delivered, source, message } of reports) {
      for (const [key2, value3] of Object.entries(message.believes ?? {})) {
        if (times.get(key2) === delivered && current2.get(key2)?.value !== value3) current2.delete(key2);
        else current2.set(key2, { key: key2, value: value3, source });
        times.set(key2, delivered);
      }
    }
    return current2;
  }
  function recall(m) {
    const { note, trust: trust2, attitude } = m;
    return {
      note,
      ...attitude && { attitude: { person: attitude.person, aspects: { ...attitude.aspects } } },
      ...trust2 && { trust: { person: trust2.person, delta: trust2.delta } }
    };
  }
  function trustHistory(reports) {
    const result = /* @__PURE__ */ new Map();
    let time4 = -1;
    const deltas = /* @__PURE__ */ new Map();
    function commit() {
      for (const [person, delta] of deltas) {
        const state = result.get(person);
        state.score = Math.min(100, Math.max(-100, state.score + delta));
      }
      deltas.clear();
    }
    for (const { message, delivered, source } of reports) {
      const trust2 = message.memory?.trust;
      if (!trust2) continue;
      if (delivered !== time4) {
        commit();
        time4 = delivered;
      }
      const entry = result.get(trust2.person) ?? { score: 0, sources: [] };
      entry.sources.push(source);
      result.set(trust2.person, entry);
      deltas.set(trust2.person, (deltas.get(trust2.person) ?? 0) + trust2.delta);
    }
    commit();
    return result;
  }
  function attitudes(reports) {
    const rows2 = /* @__PURE__ */ new Map();
    for (const { delivered: at, message, source } of reports) {
      const update = message.memory?.attitude;
      if (!update) continue;
      const { person } = update;
      for (const [aspect, value3] of Object.entries(update.aspects)) {
        const key2 = JSON.stringify([person, aspect]), prior = rows2.get(key2);
        const conflict = prior?.at === at && (prior.conflict || prior.value !== value3);
        rows2.set(key2, { person, aspect, value: value3, at, source, conflict });
      }
    }
    return [...rows2.values()].filter((row2) => !row2.conflict);
  }
  function mind(log, actor, at = log.through) {
    if (!actor || tick(at) > log.through) throw Error("Invalid perspective");
    const reports = received(log.events, actor, at);
    const relations = attitudes(reports).map(({ person, aspect, value: value3, at: at2 }) => ({ person, aspect, value: value3, at: at2 }));
    return {
      ...relations.length && { relations },
      beliefs: Object.fromEntries([...beliefs(log.events, actor, at)].map(([k, v]) => [k, v.value])),
      trust: [...trustHistory(reports)].map(([person, { score: score2 }]) => ({ person, score: score2 })),
      memories: reports.flatMap(
        ({ delivered, message }) => message.memory ? [{ at: delivered, via: message.via, ...recall(message.memory) }] : []
      )
    };
  }
  function observe(log, actor, at = log.through) {
    if (!actor || tick(at) > log.through) throw Error("Invalid perspective");
    return received(log.events, actor, at).map(({ delivered, message }) => ({
      at: delivered,
      via: message.via,
      beliefs: { ...message.believes },
      ...message.memory && { memory: recall(message.memory) },
      ...message.fragment ? { fragment: disclose(message.fragment) } : {}
    }));
  }
  function impact(log, changed) {
    const affected = new Set(changed);
    const paths = [];
    for (const e of log.events) {
      for (const [type2, refs] of [
        ["cause", e.causes],
        ["observation", e.informedBy]
      ]) {
        for (const from of refs)
          if (affected.has(from)) {
            paths.push({ from, to: e.id, type: type2 });
            affected.add(e.id);
          }
      }
    }
    return { affected: [...affected], paths };
  }
  function explain(log, id2) {
    const dependencies = /* @__PURE__ */ new Set([id2]);
    const path = [];
    for (let index = log.events.length - 1; index >= 0; index--) {
      const event = log.events[index];
      if (dependencies.has(event.id)) {
        path.push(event);
        for (const from of [...event.causes, ...event.informedBy]) dependencies.add(from);
      }
    }
    return structuredClone(path.reverse());
  }

  // src/engine/agency.ts
  function assess(action2, events, at) {
    const { target, notice, gains, fears, veto, trust: trust2 } = action2.policy;
    const actor = action2.actor;
    const reports = received(events, actor, at);
    const known = beliefs(events, actor, at);
    const sources = /* @__PURE__ */ new Set();
    const checks = [];
    const sum = (weights2) => Object.values(weights2).reduce((a, b) => a + b, 0);
    const score2 = (action2.priority ?? 0) + sum(gains) - sum(fears);
    const commitment2 = action2.policy.commitment;
    const prior = commitment2 ? events.filter((e) => e.at <= at && e.actor === actor && e.goal === action2.id && e.decision?.pursuit) : [];
    const last = prior.at(-1);
    const progress2 = last?.decision?.pursuit;
    let stage = progress2?.stage ?? 1;
    if (progress2?.completed && last?.status === "success") stage++;
    const milestones = commitment2?.milestones ?? [];
    const holds = (facts2) => Object.entries(facts2).every(([k, v]) => known.get(k)?.value === v);
    while (stage <= milestones.length && holds(milestones[stage - 1])) {
      for (const key2 of Object.keys(milestones[stage - 1])) sources.add(known.get(key2).source);
      stage++;
    }
    const withdrawal = commitment2?.withdrawVia && reports.find(
      (r) => r.delivered >= action2.at && r.delivered <= action2.until && r.message.via === commitment2.withdrawVia
    );
    function result(state) {
      return {
        state,
        score: score2,
        checks,
        ...commitment2 && {
          pursuit: {
            thread: commitment2.thread,
            stage: Math.min(stage, milestones.length + 1),
            total: milestones.length + 1,
            target: milestones[stage - 1] ?? target,
            previous: last?.id,
            expected: progress2?.stage === stage ? last?.status === "success" ? last.decision?.steps[1] : last?.decision?.rule : void 0
          }
        },
        assessment: { gains, fears, score: score2, sources: [...sources] }
      };
    }
    if (at < action2.at) return result("early");
    if (stage > milestones.length + 1) return result("satisfied");
    if (withdrawal) {
      sources.add(withdrawal.source);
      return result("withdrawn");
    }
    if (at > action2.until) return result("expired");
    if (veto) return result("veto");
    if (notice) {
      if (!reports.some((r) => r.source === notice)) return result("unreceived");
      sources.add(notice);
    }
    if (!last)
      for (const [key2, value3] of Object.entries(action2.expects ?? {})) {
        const info = known.get(key2);
        if (!info || info.value !== value3) return result("unaware");
        sources.add(info.source);
      }
    if (target && holds(target)) return result("satisfied");
    if (trust2) {
      const evidence = trustHistory(reports).get(trust2.person) ?? { score: 0, sources: [] };
      checks.push({ ...trust2, ...evidence });
      if (evidence.score < trust2.min) return result("distrust");
    }
    return result(score2 > 0 ? "active" : "averse");
  }
  function drives(world, events, at) {
    const goals = [];
    const reasons = /* @__PURE__ */ new Map();
    for (const a of world.actions) {
      if (!a.policy?.target || a.at > at || a.until < at) continue;
      const result = assess(a, events, at);
      if (result.state !== "active") continue;
      goals.push({
        id: a.id,
        actor: a.actor,
        at: a.at,
        until: a.until,
        priority: result.score,
        target: result.pursuit?.target ?? a.policy.target
      });
      reasons.set(a.id, result);
    }
    return { goals, reasons };
  }

  // src/engine/reactions.ts
  function checkReaction(a, byId2) {
    const r = a.reaction;
    if (!r) return;
    if (!a.actor || !r.key || !r.via || a.until === void 0 || a.messages || a.sets || a.onFailure)
      throw Error("Invalid reaction " + a.id);
    if (r.kind === "forward") {
      tick(r.delay);
      if (!r.channel || !r.to.length || r.to.some((to) => !to || to === a.actor) || new Set(r.to).size !== r.to.length || r.trust && (!r.trust.person || !Number.isInteger(r.trust.min) || Math.abs(r.trust.min) > 100))
        throw Error("Invalid recipients or trust " + a.id);
    } else {
      const ref = byId2.get(r.source)?.reaction;
      if (ref?.kind !== "forward" || !ref.to.includes(a.actor) || ref.key !== r.key || r.via === ref.channel || ![r.reward, r.penalty].every((n) => Number.isInteger(n) && n > 0 && n <= 100))
        throw Error("Invalid verification " + a.id);
    }
  }
  function react(a, events, at) {
    const r = a.reaction, actor = a.actor;
    const reports = received(events, actor, at);
    const wait = (key2) => ({
      messages: [],
      sources: [],
      issue: { kind: "belief", key: key2 }
    });
    const current2 = beliefs(events, actor, at).get(r.key);
    if (!current2) return wait(r.key);
    const keyed = reports.filter((t) => Object.hasOwn(t.message.believes ?? {}, r.key));
    const evidence = keyed.find(
      (t) => t.delivered === keyed.at(-1)?.delivered && t.message.via === r.via && t.message.believes[r.key] === current2.value
    );
    if (!evidence) return wait(r.via);
    if (r.kind === "forward") {
      const sources = [evidence.source];
      if (r.trust) {
        const trust2 = trustHistory(reports).get(r.trust.person);
        if ((trust2?.score ?? 0) < r.trust.min) return wait("trust/" + r.trust.person);
        sources.push(...trust2?.sources ?? []);
      }
      return {
        sources,
        messages: r.to.map((to) => ({
          to,
          via: r.channel,
          delay: r.delay,
          believes: { [r.key]: current2.value }
        }))
      };
    }
    const prior = reports.find((t) => t.source === r.source && Object.hasOwn(t.message.believes ?? {}, r.key));
    const person = events.find((e) => e.id === r.source)?.actor;
    if (!prior || !person || prior.delivered >= evidence.delivered) return wait(r.source);
    const agrees = prior.message.believes[r.key] === current2.value;
    const memory = {
      note: r.key + (agrees ? "\u4E0E\u5148\u524D\u4F20\u8A00\u543B\u5408" : "\u4E0E\u5148\u524D\u4F20\u8A00\u77DB\u76FE"),
      trust: { person, delta: agrees ? r.reward : -r.penalty }
    };
    return { sources: [r.source, evidence.source], messages: [{ to: actor, via: "\u6838\u5BF9\u6D88\u606F", memory }] };
  }

  // src/engine/planner.ts
  var matches = (facts2, needs) => Object.entries(needs).every(([k, v]) => Object.hasOwn(facts2, k) && facts2[k] === v);
  var signature = (state) => JSON.stringify(Object.entries(state).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  function plan(world, events, goal2, at) {
    const checks = /* @__PURE__ */ new Map();
    let previousStage;
    let completed;
    let withdrawal;
    let activation;
    const result = (state, steps = []) => ({
      goal: goal2.id,
      state,
      steps,
      ...previousStage && { previous: previousStage },
      ...completed && { completed },
      ...checks.size && { trust: [...checks.values()] },
      ...withdrawal && { withdrawal },
      ...activation && { activation }
    });
    if (goal2.motive) {
      const { id: id2, stage } = goal2.motive;
      const finish = (key2) => events.find(
        (e) => e.goal === key2 && e.actor === goal2.actor && e.status === "success" && e.at < at && e.decision?.milestone
      )?.id;
      if (stage > 1) {
        const prior = world.goals?.find((g) => g.motive?.id === id2 && g.motive.stage === stage - 1);
        previousStage = prior && finish(prior.id);
        if (!previousStage) return result(at > goal2.until ? "expired" : "locked");
      }
      completed = finish(goal2.id);
      if (completed) return result("satisfied");
    }
    if (goal2.paused) return result("paused");
    if (at < goal2.at) return result("waiting");
    const previous = events.filter((e) => e.at < at && e.at <= goal2.until);
    const cutoff = Math.min(at, goal2.until);
    const reports = received(previous, goal2.actor, cutoff);
    const trigger = goal2.trigger;
    if (trigger) {
      const receipt = reports.find(
        ({ message }) => message.via === trigger.via && matches(message.believes ?? {}, trigger.believes ?? {})
      );
      if (!receipt) return result(at > goal2.until ? "expired" : "dormant");
      activation = { source: receipt.source, delivered: receipt.delivered };
    }
    const cancel = goal2.withdraw;
    if (cancel) {
      const since = Math.max(goal2.at, activation?.delivered ?? 0);
      const notice = reports.find(
        ({ delivered, message }) => delivered >= since && message.via === cancel.via && matches(message.believes ?? {}, cancel.believes ?? {})
      );
      if (notice) {
        withdrawal = { source: notice.source, delivered: notice.delivered };
        return result("withdrawn");
      }
    }
    const memory = beliefs(previous, goal2.actor, cutoff);
    const initial = Object.fromEntries([...memory].map(([k, v]) => [k, v.value]));
    if (!goal2.motive && matches(initial, goal2.target)) return result("satisfied");
    if (at > goal2.until) return result("expired");
    const opinions2 = trustHistory(reports);
    function allowed(gate, rule2) {
      if (!gate) return true;
      const { score: score2, sources } = opinions2.get(gate.person) ?? { score: 0, sources: [] };
      checks.set(rule2 ?? "", { ...gate, score: score2, sources, ...rule2 && { rule: rule2 } });
      return score2 >= gate.min;
    }
    if (!allowed(goal2.trust)) return result("suspended");
    if (goal2.motive && matches(initial, goal2.target)) return result("ready");
    const rules = (world.rules ?? []).filter((r) => r.actor === goal2.actor).sort((a, b) => a.id < b.id ? -1 : 1);
    const failed = new Set(
      events.filter(
        (e) => e.actor === goal2.actor && e.status === "failed" && e.at < at && e.issues.some((issue) => issue.kind !== "busy") && e.decision?.beliefs === signature(initial)
      ).map((e) => e.decision?.rule)
    );
    const queue = [{ state: initial, elapsed: 0, cost: 0, steps: [] }];
    const seen2 = /* @__PURE__ */ new Map();
    let count = 0;
    while (queue.length) {
      if (++count > 256) return result("limited");
      queue.sort((a, b) => a.cost - b.cost || a.steps.length - b.steps.length);
      const { state, elapsed, cost, steps } = queue.shift();
      if (matches(state, goal2.target)) return result("planned", steps);
      const key2 = signature(state);
      if ((seen2.get(key2) ?? Infinity) <= elapsed || at + elapsed > goal2.until) continue;
      seen2.set(key2, elapsed);
      for (const r of rules) {
        if (!matches(state, r.needs) || !steps.length && failed.has(r.id)) continue;
        if (r.interruptWhen && matches(state, r.interruptWhen)) continue;
        if (!allowed(r.trust, r.id)) continue;
        const finish = elapsed + (r.duration ?? 0);
        if (at + finish > goal2.until) continue;
        const next = { ...state, ...r.sets };
        let enough = true;
        for (const [key3, amount] of [...Object.entries(r.consume ?? {}), ...Object.entries(r.produce ?? {})]) {
          const stock2 = state[key3];
          const balance = Number(stock2) + (Object.hasOwn(r.produce ?? {}, key3) ? amount : -amount);
          if (typeof stock2 !== "number" || balance < 0 || !world.domains[key3].includes(balance)) {
            enough = false;
            break;
          }
          next[key3] = balance;
        }
        if (!enough) continue;
        queue.push({ state: next, elapsed: finish + 1, cost: cost + (r.cost ?? 1), steps: [...steps, r.id] });
        if (queue.length > 1024) return result("limited");
      }
    }
    return result("waiting");
  }
  function intents(world, events, at) {
    const chosen = /* @__PURE__ */ new Map();
    const dynamic = drives(world, events, at);
    const goals = [...world.goals ?? [], ...dynamic.goals].sort(
      (a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.until - b.until || (a.id < b.id ? -1 : 1)
    );
    for (const goal2 of goals) {
      const actor = goal2.actor;
      if (chosen.has(actor)) continue;
      const proposal = plan(world, events, goal2, at);
      if (proposal.state === "ready") {
        chosen.set(actor, {
          id: "@plan/" + JSON.stringify([at, actor, goal2.id, null]),
          at,
          actor,
          goal: goal2.id,
          priority: goal2.priority,
          expects: goal2.target,
          decision: {
            milestone: true,
            rule: "\u786E\u8BA4\u76EE\u6807",
            steps: [],
            beliefs: signature(goal2.target),
            previous: proposal.previous,
            trust: proposal.trust,
            activation: proposal.activation
          },
          fragment: { track: goal2.motive.thread, title: actor + "\u786E\u8BA4\u76EE\u6807\u5DF2\u8FBE\u6210", detail: goal2.id }
        });
        continue;
      }
      if (proposal.state !== "planned") continue;
      const motivation = dynamic.reasons.get(goal2.id);
      const pursuit = motivation?.pursuit;
      const r = world.rules.find((rule2) => rule2.id === proposal.steps[0]);
      const state = Object.fromEntries([...beliefs(events, actor, at)].map(([k, v]) => [k, v.value]));
      chosen.set(actor, {
        id: "@plan/" + JSON.stringify([at, actor, goal2.id, r.id]),
        at,
        actor,
        goal: goal2.id,
        priority: goal2.priority,
        expects: r.needs,
        needs: r.needs,
        sets: r.sets,
        uses: r.uses,
        ...r.duration && { duration: r.duration },
        ...r.consume && { consume: r.consume },
        ...r.produce && { produce: r.produce },
        ...r.interruptWhen && { interruptWhen: r.interruptWhen },
        fragment: r.fragment ?? (pursuit ? { track: pursuit.thread, title: r.id, detail: goal2.id } : goal2.motive ? { track: goal2.motive.thread, title: r.id, detail: goal2.id } : void 0),
        decision: {
          ...pursuit && {
            previous: pursuit.previous,
            pursuit: {
              thread: pursuit.thread,
              stage: pursuit.stage,
              total: pursuit.total,
              completed: proposal.steps.length === 1,
              ...pursuit.expected && pursuit.expected !== r.id && { changedFrom: pursuit.expected }
            }
          },
          ...goal2.motive && proposal.steps.length === 1 && { milestone: true },
          ...proposal.previous && { previous: proposal.previous },
          ...motivation ? { assessment: motivation.assessment, trust: [...motivation.checks, ...proposal.trust ?? []] } : proposal.trust && { trust: proposal.trust },
          ...proposal.activation && { activation: proposal.activation },
          rule: r.id,
          steps: proposal.steps,
          beliefs: signature(state)
        },
        onFailure: r.onFailure,
        messages: [
          { to: actor, via: "\u884C\u52A8\u7ED3\u679C", believes: r.sets, ...r.fragment ? { fragment: r.fragment } : {} },
          ...r.messages ?? []
        ]
      });
    }
    return [...chosen.values()];
  }

  // src/engine/advance.ts
  function check(world) {
    if (!world.world || !world.branch) throw Error("Missing world or branch");
    const byId2 = new Map(world.actions.map((a) => [a.id, a]));
    if (byId2.size !== world.actions.length) throw Error("Duplicate action identity");
    function values(facts2) {
      for (const [key2, v] of Object.entries(facts2 ?? {})) {
        if (!key2 || !Object.hasOwn(world.domains, key2) || !world.domains[key2].includes(v) || !["boolean", "number", "string"].includes(typeof v) || typeof v === "number" && !Number.isFinite(v))
          throw Error(
            "Invalid value for " + key2 + " \xB7 " + (Object.hasOwn(world.domains, key2) ? "\u5141\u8BB8\u503C " + JSON.stringify(world.domains[key2].slice(0, 8)).slice(0, 150) : "\u5C5E\u6027\u5C1A\u672A\u5B9A\u4E49")
          );
      }
    }
    for (const list3 of [world.goals ?? [], world.rules ?? []]) {
      if (new Set(list3.map((x) => x.id)).size !== list3.length || list3.some((x) => !x.id || !x.actor))
        throw Error("Invalid planner identity");
    }
    const motives = /* @__PURE__ */ new Map();
    for (const g of world.goals ?? []) {
      if (g.motive) {
        const { id: id2, stage, thread } = g.motive;
        const steps = motives.get(id2) ?? /* @__PURE__ */ new Map();
        if (!id2 || !thread || !Number.isSafeInteger(stage) || stage < 1 || steps.has(stage) || steps.size && ![...steps.values()].includes(g.actor))
          throw Error("Invalid motive " + id2);
        steps.set(stage, g.actor);
        motives.set(id2, steps);
      }
      if (tick(g.at) > tick(g.until) || !Object.keys(g.target).length || !Number.isSafeInteger(g.priority ?? 0))
        throw Error("Invalid goal " + g.id);
      if (g.withdraw) {
        if (!g.withdraw.via.trim()) throw Error("Invalid withdrawal " + g.id);
        values(g.withdraw.believes);
      }
      values(g.target);
      if (g.trigger) {
        if (!g.trigger.via.trim()) throw Error("Invalid trigger " + g.id);
        values(g.trigger.believes);
      }
    }
    for (const [id2, steps] of motives)
      if (Math.max(...steps.keys()) !== steps.size) throw Error("Missing motive stage " + id2);
    for (const { trust: trust2 } of [...world.goals ?? [], ...world.rules ?? []])
      if (trust2 && (!trust2.person.trim() || !Number.isInteger(trust2.min) || Math.abs(trust2.min) > 100))
        throw Error("Invalid trust requirement");
    for (const r of world.rules ?? [])
      if (!(tick(r.cost ?? 1) > 0) || !Object.keys(r.sets).length && !Object.keys(r.produce ?? {}).length)
        throw Error("Invalid rule " + r.id);
    for (const a of [...world.actions, ...(world.rules ?? []).map((r) => ({ ...r, at: 0 }))]) {
      if (a.routine || a.id.startsWith("@cycle/")) throw Error("Reserved routine identity");
      if (a.repeat && (!tick(a.repeat.every) || a.repeat.end !== void 0 && tick(a.repeat.end) < a.at || a.until !== void 0 || a.after || a.choice || a.reaction || a.policy || a.hold || a.decision))
        throw Error("Invalid recurrence " + a.id);
      if (a.response) {
        const { source, delivered, via, reason } = a.response;
        if (!a.actor || a.repeat || source === a.id || !source.trim() || !via.trim() || !reason.trim())
          throw Error("Invalid response " + a.id);
        tick(delivered);
        if (a.response.index !== void 0) tick(a.response.index);
      }
      validateWorkload(a, world);
      values(a.interruptWhen);
      if (a.policy) {
        const { target, gains, fears, trust: trust2, notice } = a.policy;
        if (!a.actor || a.until === void 0 || a.reaction || a.decision || [...Object.values(gains), ...Object.values(fears)].some((n) => !Number.isSafeInteger(n) || n < 0) || target && (!Object.keys(target).length || a.sets || a.messages || a.after || a.choice || world.goals?.some((g) => g.id === a.id)) || trust2 && (!trust2.person || !Number.isInteger(trust2.min) || Math.abs(trust2.min) > 100) || notice && !byId2.has(notice))
          throw Error("Invalid policy " + a.id);
        values(target);
        const c = a.policy.commitment;
        if (c) {
          if (!target || !c.thread.trim() || c.milestones.length > 12 || c.withdrawVia !== void 0 && !c.withdrawVia.trim())
            throw Error("Invalid commitment " + a.id);
          for (const milestone of c.milestones) {
            if (!Object.keys(milestone).length) throw Error("Empty milestone " + a.id);
            values(milestone);
          }
        }
      }
      checkReaction(a, byId2);
      if (a.reaction && !Object.hasOwn(world.domains, a.reaction.key))
        throw Error("Invalid reaction key " + a.reaction.key);
      if (a.id.startsWith("@plan/") || a.id.startsWith("@start/")) throw Error("Reserved identity");
      if (!a.id || tick(a.at) > tick(a.until ?? Number.MAX_SAFE_INTEGER) || !Number.isSafeInteger(a.priority ?? 0))
        throw Error("Invalid option " + a.id);
      if (a.expects && !a.actor) throw Error("Beliefs need an actor");
      values(a.expects);
      values(a.needs);
      for (const result of [a, a.onFailure]) {
        values(result?.sets);
        for (const m of result?.messages ?? []) {
          if (!m.to || !m.via) throw Error("Invalid message");
          if (m.memory) {
            const { note, trust: trust2, attitude } = m.memory;
            if (attitude && (!attitude.person.trim() || !Object.keys(attitude.aspects).length || Object.entries(attitude.aspects).some(
              ([key2, v]) => !key2.trim() || !["boolean", "string", "number"].includes(typeof v) || typeof v === "number" && !Number.isFinite(v)
            )))
              throw Error("Invalid attitude");
            if (!note.trim() || trust2 && (!trust2.person.trim() || !Number.isInteger(trust2.delta) || Math.abs(trust2.delta) > 100))
              throw Error("Invalid memory");
          }
          tick(m.delay ?? 0);
          values(m.believes);
        }
      }
    }
    const visited = /* @__PURE__ */ new Set();
    const path = [];
    function visit(id2) {
      if (visited.has(id2)) return;
      const a = byId2.get(id2);
      if (!a) throw Error("Unknown prerequisite " + id2);
      if (path.includes(id2))
        throw Error("Dependency cycle: " + [...path.slice(path.indexOf(id2)), id2].join(" -> "));
      path.push(id2);
      for (const parent of a.after ?? []) {
        if (byId2.get(parent)?.repeat) throw Error("Prerequisite must name a single action");
        visit(parent);
      }
      path.pop();
      visited.add(id2);
    }
    for (const a of world.actions) visit(a.id);
  }
  function compare(a, b) {
    return Number(Boolean(a.actor)) - Number(Boolean(b.actor)) || (b.priority ?? 0) - (a.priority ?? 0) || (a.until ?? Infinity) - (b.until ?? Infinity) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  }
  function inspect(required, state, subjective = false) {
    const issues = [];
    const sources = /* @__PURE__ */ new Set();
    for (const [key2, expected] of Object.entries(required ?? {})) {
      const current2 = state.get(key2);
      if (current2) sources.add(current2.source);
      if (current2?.value !== expected) {
        issues.push({
          kind: subjective ? "belief" : current2 ? "mismatch" : "unknown",
          key: key2,
          expected,
          ...current2 && { actual: current2.value, source: current2.source }
        });
      }
    }
    return { issues, sources: [...sources] };
  }
  function group(a) {
    return JSON.stringify([a.actor, a.choice]);
  }
  function resolve(world, run, at, previous, taken, reality, due, active2) {
    const waiting = [];
    const attempts = settle(run, at, active2, reality);
    const actors = new Map(active2.map((e) => [e.actor, e]));
    const occupied = new Map(active2.flatMap((e) => e.occupation.resources.map((key2) => [key2, e])));
    const working = /* @__PURE__ */ new Map();
    const reserved = /* @__PURE__ */ new Map();
    const options = intents(world, run.events, at);
    const acted = /* @__PURE__ */ new Set();
    for (const a of due) {
      if (a.policy?.notice) {
        const predecessor = previous.get(a.policy.notice);
        if (predecessor?.status !== "success" || !predecessor.messages.some((m) => m.to === a.actor)) continue;
      }
      if (!a.policy || at > a.until) {
        options.push(a);
        continue;
      }
      if (a.choice && taken.has(group(a))) continue;
      const evaluation = assess(a, run.events, at);
      if (evaluation.state !== "active") {
        waiting.push({ id: a.id, until: a.until, issues: [{ kind: "belief", key: evaluation.state }] });
        continue;
      }
      options.push({
        ...a,
        priority: evaluation.score,
        decision: {
          rule: a.fragment?.title ?? a.id,
          steps: [],
          beliefs: "",
          assessment: evaluation.assessment,
          trust: evaluation.checks
        }
      });
    }
    for (const a of options.sort(compare)) {
      if (a.at > at || previous.has(a.id) || a.choice && taken.has(group(a))) continue;
      const reasons = inspect(
        a.expects,
        a.actor && a.expects ? beliefs(run.events, a.actor, at) : /* @__PURE__ */ new Map(),
        true
      );
      const pending = (a.after ?? []).filter((id2) => previous.get(id2)?.status !== "success").map((key2) => ({ kind: "prerequisite", key: key2 }));
      pending.push(...reasons.issues);
      if (a.response) {
        const { source, via, delivered, index } = a.response;
        const origin = previous.get(source);
        const matching = origin?.messages.filter(
          (m, i) => (index === void 0 || i === index) && m.to === a.actor && m.via === via && origin.at + (m.delay ?? 0) === delivered
        );
        if (delivered > at || !matching?.length)
          pending.push({ kind: "belief", key: "\u672A\u6536\u5230\u5F15\u7528\u7684\u6D88\u606F", source });
        else if (matching.length > 1)
          pending.push({ kind: "belief", key: "\u591A\u6761\u6D88\u606F\u5339\u914D\uFF0C\u8BF7\u6307\u5B9A index", source });
        else reasons.sources.push(source);
      }
      const expired = a.until !== void 0 && at > a.until;
      const reaction = a.reaction && !expired && !pending.length ? react(a, run.events, at) : void 0;
      if (reaction?.issue) pending.push(reaction.issue);
      if (pending.length && !expired && !a.routine) {
        waiting.push({ id: a.id, issues: pending, ...a.until !== void 0 && { until: a.until } });
        continue;
      }
      if (a.decision && a.actor && acted.has(a.actor)) continue;
      const owner = a.actor && actors.get(a.actor);
      if (!expired && owner && owner.occupation.release !== a.id && !a.routine) {
        if (!a.id.startsWith("@plan/"))
          waiting.push({
            id: a.id,
            until: a.until,
            issues: [{ kind: "busy", key: a.actor, source: owner.id }]
          });
        continue;
      }
      const checked = inspect(a.needs, reality);
      if (a.routine) {
        checked.issues.push(...pending);
        if (owner) checked.issues.push({ kind: "busy", key: a.actor, source: owner.id });
      }
      const blocked = interruption(a.interruptWhen, reality);
      checked.issues.push(...blocked.map((issue) => ({ ...issue, kind: "mismatch" })));
      checked.sources.push(...blocked.map((issue) => issue.source));
      const { debit, credit } = charge(a, reality, world, checked.issues, checked.sources);
      if (!expired && !a.routine && checked.issues.some((i) => i.kind === "unknown")) {
        waiting.push({ id: a.id, issues: checked.issues, ...a.until !== void 0 && { until: a.until } });
        continue;
      }
      const issues = expired ? [...pending, { kind: "deadline", key: a.id }] : checked.issues;
      if (!expired && !issues.length) {
        if (a.actor && (a.duration || a.hold) && working.has(a.actor))
          issues.push({ kind: "busy", key: a.actor, source: working.get(a.actor) });
        for (const key2 of /* @__PURE__ */ new Set([
          ...a.uses ?? [],
          ...Object.keys(a.sets ?? {}),
          ...Object.keys(debit),
          ...Object.keys(credit)
        ])) {
          const holder2 = occupied.get(key2);
          if (holder2 && holder2.occupation.release !== a.id) {
            issues.push({ kind: "busy", key: key2, source: holder2.id });
            continue;
          }
          const other = reserved.get(key2);
          if (!other) continue;
          if (!a.actor && Object.hasOwn(a.sets ?? {}, key2))
            throw Error("Conflicting facts " + key2 + ": " + other + ", " + a.id);
          issues.push({ kind: "busy", key: key2, source: other });
        }
      }
      if (a.decision && a.actor) acted.add(a.actor);
      const status3 = expired ? "expired" : issues.length ? "failed" : "success";
      if (status3 !== "success" && a.decision?.pursuit) a.decision.pursuit.completed = false;
      const effect2 = expired ? void 0 : issues.length ? a.onFailure : a;
      if (status3 === "success" && a.actor) working.set(a.actor, a.duration ? "@start/" + a.id : a.id);
      for (const key2 of [
        ...Object.keys(effect2?.sets ?? {}),
        ...status3 === "success" ? [...Object.keys(debit), ...Object.keys(credit)] : []
      ]) {
        if (reserved.has(key2) || occupied.has(key2) && occupied.get(key2).occupation.release !== a.id)
          throw Error("Conflicting effects " + key2);
        reserved.set(key2, status3 === "success" && a.duration ? "@start/" + a.id : a.id);
      }
      if (status3 === "success")
        for (const key2 of a.uses ?? []) reserved.set(key2, a.duration ? "@start/" + a.id : a.id);
      if (!expired && a.choice) taken.add(group(a));
      const causes = expired ? [] : [.../* @__PURE__ */ new Set([...a.after ?? [], ...checked.sources])];
      const reports = expired ? pending.flatMap((i) => i.source ? [i.source] : []) : reasons.sources;
      if (status3 === "success" && reaction) reports.push(...reaction.sources);
      if (a.decision?.assessment) reports.push(...a.decision.assessment.sources);
      if (a.decision?.previous) reports.push(a.decision.previous);
      if (a.decision?.activation && !reports.includes(a.decision.activation.source))
        reports.push(a.decision.activation.source);
      const outcome = structuredClone({
        id: a.id,
        at,
        status: status3,
        ...a.decision && { decision: a.decision },
        ...a.routine && { routine: a.routine },
        ...a.response && { response: a.response },
        causes,
        informedBy: [.../* @__PURE__ */ new Set([...reports, ...(a.decision?.trust ?? []).flatMap((t) => t.sources)])],
        issues,
        sets: effect2?.sets ?? {},
        messages: status3 === "success" && reaction ? reaction.messages : effect2?.messages ?? [],
        ...a.actor && { actor: a.actor },
        ...a.goal && { goal: a.goal },
        ...a.choice && { choice: a.choice },
        ...status3 === "success" && a.fragment && { fragment: a.fragment }
      });
      if (status3 === "success" && a.produce) {
        outcome.produced = { ...a.produce };
        outcome.sets = { ...outcome.sets, ...credit };
        if (a.id.startsWith("@plan/")) outcome.messages.push({ to: a.actor, via: "\u5165\u5E93", believes: credit });
      }
      const event = startWork(run, a, outcome, debit);
      attempts.push(event);
      if (event.occupation) actors.set(a.actor, event);
    }
    run.events.push(...attempts);
    const candidates = new Map([...due, ...options].map((a) => [a.id, a]));
    run.waiting = waiting.filter((w) => {
      const option = candidates.get(w.id);
      return !option.choice || !taken.has(group(option));
    });
    run.through = at;
    for (const event of attempts) {
      previous.set(event.id, event);
      for (const [key2, value3] of Object.entries(event.sets)) reality.set(key2, { key: key2, value: value3, source: event.id });
    }
  }
  function advance(world, horizon, options = {}) {
    const rounds = advanceRounds(world, horizon, options);
    let step = rounds.next();
    while (!step.done) step = rounds.next();
    return step.value;
  }
  function* advanceRounds(world, horizon, options = {}) {
    check(world);
    tick(horizon);
    let remaining = tick(options.budget ?? Number.MAX_SAFE_INTEGER);
    const input = JSON.stringify(world);
    const run = options.from ? structuredClone(options.from) : { world: world.world, branch: world.branch, input, through: -1, events: [], waiting: [], paused: false };
    if (run.input !== input || run.through > horizon) throw Error("Stale simulation cursor");
    const previous = new Map(run.events.map((e) => [e.id, e]));
    const taken = new Set(run.events.filter((e) => e.choice && e.status !== "expired").map(group));
    const reality = run.through < 0 ? /* @__PURE__ */ new Map() : snapshot(run);
    const scheduled = world.actions.filter((a) => !a.repeat && !a.policy?.target && !previous.has(a.id) && !previous.has("@start/" + a.id)).sort((a, b) => b.at - a.at);
    let due = [];
    let active2 = occupations(run.events, run.through + 1);
    const wake2 = /* @__PURE__ */ new Set();
    const schedule2 = (n) => {
      if (n > run.through && n <= horizon) wake2.add(n);
    };
    for (const a of [...world.actions, ...world.goals ?? []]) {
      schedule2(a.at);
      if (a.until !== void 0) schedule2(a.until + 1);
    }
    const cycles = /* @__PURE__ */ new Map();
    function enqueue(template, after) {
      const { every, end } = template.repeat;
      const next = template.at + Math.max(0, Math.floor((after - template.at) / every) + 1) * every;
      if (next > horizon || next > (end ?? Infinity)) return;
      if (!cycles.has(next)) cycles.set(next, []);
      cycles.get(next).push(template);
      schedule2(next);
    }
    for (const a of world.actions) if (a.repeat) enqueue(a, run.through);
    function effects(e) {
      schedule2(e.at + 1);
      if (e.occupation) schedule2(e.occupation.until);
      for (const m of e.messages) schedule2(e.at + (m.delay ?? 0));
    }
    for (const e of run.events) effects(e);
    while (wake2.size) {
      const next = Math.min(...wake2);
      if (remaining-- === 0) {
        run.through = next - 1;
        run.paused = true;
        return run;
      }
      yield { next, run };
      wake2.delete(next);
      const start2 = run.events.length;
      while (scheduled.length && scheduled.at(-1).at <= next) due.push(scheduled.pop());
      for (const template of cycles.get(next) ?? []) {
        due.push({ ...template, at: next, id: "@cycle/" + next + "/" + template.id, routine: template.id });
        enqueue(template, next);
      }
      cycles.delete(next);
      active2 = active2.filter((e) => e.occupation.until >= next);
      resolve(world, run, next, previous, taken, reality, due, active2);
      const finished = /* @__PURE__ */ new Set();
      for (let i = start2; i < run.events.length; i++) {
        const e = run.events[i];
        if (e.occupation) active2.push(e);
        if (e.issues.some((issue) => issue.kind === "interrupted")) finished.add(e.id);
      }
      if (finished.size) active2 = active2.filter((e) => !finished.has(e.occupation.release));
      due = due.filter(
        (a) => !previous.has(a.id) && !previous.has("@start/" + a.id) && (!a.choice || !taken.has(group(a)))
      );
      if (options.stopAtEvent && run.events.length > start2) {
        run.paused = next < horizon;
        return run;
      }
      for (const e of run.events.slice(start2)) effects(e);
    }
    run.through = horizon;
    run.paused = false;
    return run;
  }

  // src/engine/work.ts
  function readWork(work, log, cut = work.passages.length) {
    return inspectWork(work, log, cut).review;
  }
  function inspectWork(work, log, cut = work.passages.length) {
    if (work.world !== log.world || work.branch !== log.branch) throw Error("Wrong world edition");
    if (tick(cut) > work.passages.length) throw Error("Invalid cut");
    const successful = new Set(log.events.filter((e) => e.status === "success").map((e) => e.id));
    const published = work.passages.slice(0, cut);
    const positions = new Map(work.passages.map((p, i) => [p.id, i + 1]));
    if (positions.size !== work.passages.length) throw Error("Duplicate passage");
    const stale = published.filter((p) => !successful.has(p.event)).map((p) => p.id);
    const valid = published.filter((p) => successful.has(p.event));
    function check2(a) {
      const pos = positions.get(a.passage);
      if (pos === void 0) return -1;
      if (pos > cut) return 0;
      const p = published[pos - 1];
      return successful.has(p.event) && p.version === a.version && a.quote.trim() && p.text.includes(a.quote) ? pos : -1;
    }
    const checks = [];
    const promises = work.promises.flatMap((p, index) => {
      const seed = check2(p.seed);
      if (!seed) return [];
      const evidence = p.evidence.map((a) => a ? check2(a) : 0);
      const payoff = p.payoff ? check2(p.payoff) : 0;
      checks.push({ index, seed, evidence, payoff });
      const anchors2 = [p.seed, ...p.evidence, ...p.payoff ? [p.payoff] : []].flatMap(
        (a) => a && check2(a) > 0 ? [published[check2(a) - 1].event] : []
      );
      const broken = seed < 0 || evidence.some((i) => i < 0) || payoff < 0 || payoff > 0 && (payoff < p.earliest || payoff <= seed || evidence.some((i) => i === 0 || i > payoff));
      const state = broken ? "\u5F85\u590D\u6838" : payoff ? "\u5DF2\u56DE\u6536" : evidence.every((i) => i > 0) && cut >= p.earliest ? "\u53EF\u56DE\u6536" : cut >= p.due ? "\u5F85\u8DDF\u8FDB" : "\u5DF2\u57CB\u8BBE";
      return [{ title: p.question, state, anchors: anchors2, overdue: cut >= p.due && state !== "\u5DF2\u56DE\u6536" }];
    });
    return {
      checks,
      review: { work: work.id, cut, stale, disclosed: [...new Set(valid.flatMap((p) => p.reveals))], promises }
    };
  }

  // src/project/anchors.ts
  function assessAnchors(view2, at = view2.through) {
    const list3 = view2.project.storyAnchors ?? [];
    if (!list3.length) return [];
    const log = { ...view2, world: view2.project.world, branch: view2.project.branch };
    const events = view2.events.filter((e) => e.at <= at && e.status === "success");
    const byId2 = new Map(events.map((e) => [e.id, e]));
    return list3.map((anchor2) => {
      const { id: id2, title: title2, strength, condition: c, after } = anchor2;
      const end = c.kind === "event" ? c.before - 1 : c.at;
      const report2 = (state, evidence, when) => ({
        id: id2,
        title: title2,
        strength,
        state,
        end,
        evidence,
        when,
        blocked: strength === "locked" && state === "violated",
        ...state === "pending" && { remaining: end - at }
      });
      const trigger = after ? byId2.get(after) : void 0;
      if (after && !trigger) return report2("dormant");
      if (c.kind === "event") {
        const from = Math.max(c.from, trigger ? trigger.at + 1 : 0);
        const found = events.find(
          (e) => e.at >= from && e.at < c.before && (!c.event || e.id === c.event) && (!c.actor || e.actor === c.actor) && Object.entries(c.sets ?? {}).every(([key2, value3]) => e.sets[key2] === value3)
        );
        if (found) return report2(c.forbid ? "violated" : "met", found.id, found.at);
        return report2(at < end ? "pending" : c.forbid ? "met" : "violated");
      }
      if (at < c.at) return report2("pending");
      if (trigger && trigger.at >= c.at) return report2("unknown");
      const fact = (c.kind === "fact" ? snapshot(log, c.at) : beliefs(events, c.actor, c.at)).get(c.key);
      return fact ? report2(fact.value === c.equals ? "met" : "violated", fact.source, c.at) : report2("unknown");
    });
  }
  var conditionLabel = (a) => {
    const c = a.condition;
    const scope = a.after ? "\u5728 " + a.after + " \u6210\u529F\u540E \xB7 " : "";
    if (c.kind === "event")
      return scope + "T" + c.from + " \u81F3 T" + (c.before - 1) + " \xB7 " + (c.forbid ? "\u7981\u6B62" : "\u9700\u53D1\u751F") + " " + [c.actor, c.event, ...Object.entries(c.sets ?? {}).map(([k, v]) => k + "=" + v)].filter(Boolean).join(" \xB7 ");
    return scope + "T" + c.at + " \xB7 " + (c.kind === "belief" ? c.actor + " \u76F8\u4FE1 " : "") + c.key + "=" + c.equals;
  };

  // src/services/registry.ts
  function operation(schema2, help, apply, options = {}) {
    return {
      schema: schema2,
      help,
      preserveHistory: !!options.preserveHistory,
      run: (p, input, version3) => apply(p, schema2.parse(input), version3)
    };
  }
  function condition(schema2, help, test) {
    return {
      schema: schema2,
      help,
      run: (v, input, registry) => test(v, schema2.parse(input), registry)
    };
  }
  var panelRows = external_exports.array(
    external_exports.object({
      title: external_exports.string(),
      detail: external_exports.string(),
      ref: external_exports.string().optional(),
      event: external_exports.string().optional()
    })
  );
  var Registry = class {
    revision = 0;
    get generation() {
      return this.revision;
    }
    entries = /* @__PURE__ */ new Map();
    constructor(domains = []) {
      for (const d of domains) this.register(d);
    }
    get domains() {
      return [...this.entries.values()].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    }
    forView(view2, at = view2.through) {
      return this.domains.filter((d) => !d.appliesTo || d.appliesTo(view2, at));
    }
    register(domain) {
      if (!/^[a-z][a-z0-9.-]*$/.test(domain.id) || this.entries.has(domain.id))
        throw Error("Invalid or duplicate plugin " + domain.id);
      if (domain.commands && Object.hasOwn(domain.commands, "remove")) throw Error("Reserved command remove");
      for (const kind of ["commands", "checks", "removals"])
        for (const key2 of Object.keys(domain[kind] ?? {})) {
          if (this.find(kind, key2)) throw Error("Duplicate " + kind + " " + key2);
        }
      const ids = new Set(this.domains.flatMap((d) => d.panels?.map((p) => p.id) ?? []));
      for (const panel2 of domain.panels ?? []) {
        if (ids.has(panel2.id)) throw Error("Duplicate panel " + panel2.id);
        ids.add(panel2.id);
      }
      this.entries.set(domain.id, domain);
      this.revision++;
      return () => {
        if (this.entries.get(domain.id) === domain) {
          this.entries.delete(domain.id);
          this.revision++;
        }
      };
    }
    find(kind, key2) {
      for (const d of this.entries.values()) {
        const table = d[kind];
        if (table && Object.hasOwn(table, key2)) return table[key2];
      }
    }
    lookup(key2) {
      if (key2 !== "remove") return this.find("commands", key2);
      const types = this.domains.flatMap((d) => Object.keys(d.removals ?? {})).sort();
      if (!types.length) return;
      return operation(
        external_exports.object({
          op: external_exports.literal("remove"),
          type: external_exports.enum(types),
          id: external_exports.string().trim().min(1).max(224)
        }).strict().refine(
          (o) => o.id.length <= (o.type === "asset" ? 224 : o.type === "entity" ? 210 : 200),
          "\u5220\u9664\u5BF9\u8C61 ID \u8FC7\u957F"
        ),
        "remove(type,id) \u652F\u6301 " + types.join("\u3001") + (types.includes("entity") ? "\u3002entity \u7528\u5B8C\u6574\u5F15\u7528 character:\u4EBA\u7269ID \u7B49\uFF0C\u540C\u5220\u76F4\u63A5\u5173\u7CFB\u3002relation \u7528\u8BB0\u5F55 ID\u3002" : "") + (types.includes("asset") ? "\u7D20\u6750\u7528 mediaId@\u7248\u672C\u3002" : ""),
        (p, c) => {
          const remove = this.find("removals", c.type);
          if (!remove) throw Error("Unknown removal " + c.type);
          remove(p, c.id);
        }
      );
    }
    command(key2) {
      const item = this.lookup(key2);
      if (!item) throw Error("Unknown operation " + key2);
      return item;
    }
    check(key2) {
      const item = this.find("checks", key2);
      if (!item) throw Error("Unknown check " + key2);
      return { ...item, run: (view2, input) => item.run(view2, input, this) };
    }
    parser(type2) {
      return external_exports.object({ [type2]: external_exports.string() }).passthrough().transform((v, ctx) => {
        const key2 = v[type2];
        const item = type2 === "op" ? this.lookup(key2) : this.find("checks", key2);
        if (!item) {
          ctx.addIssue({ code: "custom", message: "Unknown " + type2 + " " + key2 });
          return external_exports.NEVER;
        }
        const result = item.schema.safeParse(v);
        if (!result.success) {
          for (const issue of result.error.issues) ctx.addIssue(issue);
          return external_exports.NEVER;
        }
        return result.data;
      });
    }
    panels(view2, context) {
      return this.forView(view2).flatMap(
        (d) => (d.panels ?? []).map(({ rows: rows2, ...meta }) => {
          const panel2 = { placement: "catalog", ...meta, source: d.id };
          try {
            return { ...panel2, rows: rows2 ? panelRows.parse(rows2(view2, context)) : void 0 };
          } catch {
            return { ...panel2, rows: [{ title: "\u9762\u677F\u6570\u636E\u52A0\u8F7D\u5931\u8D25", detail: "\u8BF7\u68C0\u67E5\u63D2\u4EF6 " + d.id }] };
          }
        })
      ).sort((a, b) => a.order - b.order);
    }
    describe() {
      return {
        nodeTypes: [...new Set(this.domains.flatMap((d) => d.nodes ?? []))].sort(),
        plugins: this.domains.map((d) => d.id),
        operations: [
          ...this.domains.flatMap((d) => Object.values(d.commands ?? {}).map((v) => v.help)),
          ...this.domains.some((d) => d.removals) ? [this.command("remove").help] : []
        ],
        checks: this.domains.flatMap((d) => Object.values(d.checks ?? {}).map((v) => v.help))
      };
    }
  };

  // src/plugins/shared.ts
  function put(items, item, key2) {
    const i = items.findIndex((v) => key2(v) === key2(item));
    if (i < 0) items.push(item);
    else items[i] = item;
  }
  var byId = (v) => v.id ?? "";
  function removeById(list3, id2) {
    const i = list3.findIndex((x) => x.id === id2);
    if (i === -1) throw Error("\u5220\u9664\u5BF9\u8C61\u4E0D\u5B58\u5728 " + id2);
    list3.splice(i, 1);
  }
  function removeDomain(p, key2) {
    if (!Object.hasOwn(p.domains, key2)) throw Error("\u6CA1\u6709\u5B9A\u4E49\u5C5E\u6027 " + key2);
    const anchor2 = p.storyAnchors?.find(
      ({ condition: c }) => c.kind === "event" ? Object.hasOwn(c.sets ?? {}, key2) : c.key === key2
    );
    if (anchor2) throw Error("\u5C5E\u6027\u4ECD\u88AB\u6545\u4E8B\u951A\u70B9\u5F15\u7528\uFF0C\u8BF7\u5148\u6838\u5BF9 anchor:" + anchor2.id);
    delete p.domains[key2];
  }

  // src/plugins/anchors.ts
  var anchors = {
    id: "anchors",
    nodes: ["anchor"],
    appliesTo: (v) => !!v.project.storyAnchors?.length,
    commands: {
      "anchor.put": operation(
        external_exports.object({ op: external_exports.literal("anchor.put"), item: storyAnchor }).strict(),
        "anchor.put(item:{id,title,strength?:guided|locked|preferred|exploratory,after?:\u6210\u529F\u4E8B\u4EF6ID,condition})\u3002condition \u4E3A {kind:event,before,from?,event?,actor?,sets?,forbid?}\uFF08\u4E0D\u542B before\uFF09\uFF0C\u6216 {kind:fact|belief,key,equals,at,actor?}\uFF08belief \u5FC5\u586B actor\uFF09\u3002\u53EA\u68C0\u67E5\u7ED3\u679C\uFF0C\u4E0D\u751F\u6210\u884C\u52A8\u3002",
        (p, c) => put(p.storyAnchors ??= [], c.item, byId)
      )
    },
    removals: { anchor: (p, id2) => removeById(p.storyAnchors ?? [], id2) },
    graph(v, at, { add, edge }) {
      assessAnchors(v, at).forEach((report2, i) => {
        const a = v.project.storyAnchors[i];
        const ref = add("anchor", a.id, a.title, { ...a, report: report2 }, conditionLabel(a), report2.when, report2.state);
        if (report2.evidence) edge("event:" + report2.evidence, ref, "evidence", report2.evidence);
      });
    },
    context: ({ view: view2 }) => {
      const risk = assessAnchors(view2).filter(
        (r) => r.strength !== "exploratory" && (r.state === "unknown" || r.state === "violated" || r.remaining !== void 0 && r.remaining <= 2)
      );
      return risk.length ? [
        {
          priority: 85,
          text: "\u6709 " + risk.length + " \u4E2A\u6545\u4E8B\u951A\u70B9\u5373\u5C06\u5230\u671F\u6216\u9700\u590D\u6838\u3002\u7528 world_query \u67E5 anchor\u3002"
        }
      ] : [];
    }
  };

  // src/plugins/responses.ts
  function signals(events, at) {
    const visible = events.filter((e) => e.at <= at);
    const prior = /* @__PURE__ */ new Map();
    const handled = /* @__PURE__ */ new Map();
    const informed = /* @__PURE__ */ new Map();
    const actors = /* @__PURE__ */ new Map();
    const key2 = (actor, source, via, delivered, index) => JSON.stringify([actor, source, via, delivered, index]);
    for (const e of visible) {
      if (!e.actor || e.status !== "success") continue;
      actors.set(e.actor, e);
      for (const id2 of e.informedBy)
        if (id2 !== e.response?.source) informed.set(JSON.stringify([e.actor, id2]), e.at);
      if (e.response)
        handled.set(
          key2(e.actor, e.response.source, e.response.via, e.response.delivered, e.response.index),
          e.id
        );
    }
    const receipts = visible.flatMap(
      (e) => e.messages.flatMap((m, index) => {
        const delivered = e.at + (m.delay ?? 0);
        return delivered <= at ? [{ e, m, index, delivered }] : [];
      })
    ).sort((a, b) => a.delivered - b.delivered);
    const rows2 = receipts.flatMap(({ e, m, index, delivered }) => {
      const changes = [];
      for (const [field3, value3] of Object.entries(m.believes ?? {})) {
        const id2 = JSON.stringify([m.to, field3]);
        const old = prior.get(id2);
        if (old && old.value !== value3)
          changes.push({ field: field3, from: old.value, to: value3, simultaneous: old.at === delivered });
        prior.set(id2, { value: value3, at: delivered });
      }
      if (!changes.length && !m.memory) return [];
      const basis = { source: e.id, via: m.via, delivered, index };
      const answered = handled.get(key2(m.to, e.id, m.via, delivered, index)) ?? handled.get(key2(m.to, e.id, m.via, delivered));
      const last = actors.get(m.to);
      const state = answered ? "answered" : (informed.get(JSON.stringify([m.to, e.id])) ?? -1) >= delivered ? "acted" : "open";
      const summary = [
        ...changes.map((c) => c.field + (c.simultaneous ? " \u540C\u65F6\u6536\u5230\u4E0D\u540C\u8BF4\u6CD5" : " " + c.from + " \u2192 " + c.to)),
        m.memory?.note
      ].filter(Boolean).join(" \xB7 ");
      return [
        {
          id: JSON.stringify([e.id, index]),
          actor: m.to,
          basis,
          summary: summary.slice(0, 200),
          state,
          answered,
          changes,
          attitude: m.memory?.attitude,
          last: last ? { event: last.id, at: last.at, title: last.fragment?.title ?? last.decision?.rule ?? last.id } : void 0
        }
      ];
    });
    return rows2.sort((a, b) => b.basis.delivered - a.basis.delivered || b.changes.length - a.changes.length);
  }
  function highlights(events, at, since = -1) {
    const seen2 = /* @__PURE__ */ new Set();
    const items = [];
    for (const s of signals(events, at)) {
      if (s.basis.delivered <= since || seen2.has(s.actor)) continue;
      seen2.add(s.actor);
      if (s.state !== "open") continue;
      items.push({ actor: s.actor, basis: s.basis, summary: s.summary, last: s.last });
      if (items.length === 3) break;
    }
    return items;
  }
  var responses = {
    id: "responses",
    nodes: ["signal"],
    appliesTo: (v, at) => v.events.some((e) => e.messages.some((m) => e.at + (m.delay ?? 0) <= at && (!!m.believes || !!m.memory))),
    graph(view2, at, { add, edge }) {
      for (const s of signals(view2.events, at)) {
        const ref = add("signal", s.id, s.actor + " \xB7 " + s.basis.via, s, s.summary, s.basis.delivered, s.state);
        edge("event:" + s.basis.source, ref, "delivered", s.basis.source);
        edge(ref, add("character", s.actor), "recipient");
        if (s.answered) edge(ref, "event:" + s.answered, "response", s.answered);
      }
    },
    context: ({ view: view2 }) => {
      const leads = highlights(view2.events, view2.through);
      return leads.length ? [
        {
          priority: 74,
          text: "\u573A\u5916\u7EBF\u7D22 " + leads.map((s) => s.actor + " T" + s.basis.delivered).join("\u3001") + "\u3002\u53EF\u67E5 signal \u6216\u8BD5\u6F14\u540E\u81EA\u4E3B\u51B3\u5B9A\u662F\u5426\u8DDF\u8FDB\uFF0C\u6838\u5BF9\u4EBA\u7269\u6240\u77E5\uFF0C\u6309\u4F5C\u8005\u8981\u6C42\u9001\u5BA1\u3002"
        }
      ] : [];
    }
  };

  // src/plugins/perspectives.ts
  function perspectives(view2, at = view2.through) {
    const facts2 = snapshot({ ...view2, world: view2.project.world, branch: view2.project.branch }, at);
    const actors = /* @__PURE__ */ new Map();
    for (const event of view2.events)
      for (const message of event.messages) {
        const delivered = event.at + (message.delay ?? 0);
        if (delivered > at || !message.believes && !message.memory?.attitude) continue;
        if (!actors.has(message.to)) actors.set(message.to, []);
        actors.get(message.to).push({ delivered, message, source: event.id });
      }
    const gaps = [];
    const relations = [];
    for (const [actor, reports] of actors) {
      reports.sort((a, b) => a.delivered - b.delivered);
      for (const row2 of attitudes(reports)) relations.push({ actor, ...row2 });
      for (const [key2, info] of reportBeliefs(reports)) {
        const fact = facts2.get(key2);
        if (fact && fact.value !== info.value)
          gaps.push({
            actor,
            key: key2,
            belief: info.value,
            truth: fact.value,
            source: info.source,
            basis: fact.source
          });
      }
    }
    return { relations, gaps };
  }
  var perspectivesDomain = {
    id: "perspectives",
    nodes: ["attitude", "gap"],
    appliesTo: (v, at) => v.events.some(
      (e) => e.messages.some((m) => e.at + (m.delay ?? 0) <= at && (!!m.memory?.attitude || !!m.believes))
    ),
    graph(view2, at, { add, edge }) {
      const { relations, gaps } = perspectives(view2, at);
      for (const r of relations) {
        const ref = add(
          "attitude",
          JSON.stringify([r.actor, r.person, r.aspect]),
          r.actor + " \u5BF9 " + r.person + " \xB7 " + r.aspect,
          r,
          String(r.value),
          r.at
        );
        edge(add("character", r.actor), ref, "feels");
        edge(ref, add("character", r.person), "toward");
        edge("event:" + r.source, ref, "evidence", r.source);
      }
      for (const g of gaps) {
        const ref = add(
          "gap",
          JSON.stringify([g.actor, g.key]),
          g.actor + " \xB7 " + g.key,
          g,
          "\u4EE5\u4E3A\u662F" + String(g.belief) + "\uFF0C\u5B9E\u9645\u662F" + String(g.truth)
        );
        edge(add("character", g.actor), ref, "believes");
        edge("event:" + g.source, ref, "impression", g.source);
        edge("event:" + g.basis, ref, "reality", g.basis);
      }
    },
    checks: {
      attitude: condition(
        external_exports.object({
          kind: external_exports.literal("attitude"),
          actor: id,
          person: id,
          aspect: id,
          equals: external_exports.union([external_exports.number(), external_exports.string(), external_exports.boolean()])
        }).strict(),
        "attitude(actor,person,aspect,equals) \u6838\u5BF9\u5B9A\u5411\u611F\u53D7\u6216\u610F\u56FE",
        (v, c) => {
          const record = attitudes(received(v.events, c.actor, v.through)).find(
            (r) => r.person === c.person && r.aspect === c.aspect
          );
          return { ok: record?.value === c.equals, actual: record?.value, source: record?.source };
        }
      )
    },
    context: ({ view: view2 }) => {
      const { gaps } = perspectives(view2);
      return gaps.length ? [
        {
          priority: 72,
          text: "\u4EBA\u7269\u8BA4\u77E5\u4E0E\u4E8B\u5B9E\u4E0D\u7B26 " + gaps.length + " \u9879\u3002world_query \u53EF\u67E5 gap\uFF0C\u4EBA\u7269\u6240\u77E5\u7528 world_read(actor)\u3002"
        }
      ] : [];
    },
    panels: [
      {
        id: "gaps",
        title: "\u8BA4\u77E5\u5DEE\u5F02",
        placement: "timeline",
        order: 43,
        rows: (view2) => perspectives(view2).gaps.map((g) => ({
          title: g.actor + " \xB7 " + g.key,
          detail: "\u4EE5\u4E3A\u662F" + g.belief + "\uFF0C\u5B9E\u9645\u662F" + g.truth,
          ref: "gap:" + JSON.stringify([g.actor, g.key]),
          event: g.source
        }))
      }
    ]
  };

  // src/project/threads.ts
  function threadNames(project2) {
    const declarations = (project2.entities ?? []).filter((e) => e.kind === "thread");
    const ids = new Set(declarations.map((e) => e.id));
    const aliases = /* @__PURE__ */ new Map();
    for (const t of declarations) {
      for (const name4 of [t.name, ...t.aliases ?? []]) {
        if (ids.has(name4)) continue;
        aliases.set(name4, aliases.has(name4) && aliases.get(name4) !== t.id ? null : t.id);
      }
    }
    const resolve2 = (track) => track ? ids.has(track) ? track : aliases.get(track) ?? void 0 : void 0;
    return { resolve: resolve2, declarations };
  }
  function storyTracks(v) {
    const prose = new Set(v.project.passages.map((p) => p.event));
    const { resolve: resolve2, declarations } = threadNames(v.project);
    const lane = (e) => {
      const raw = e.fragment?.track;
      if (prose.has(e.id) && !e.fragment?.offstage) return "\u6B63\u6587";
      const match2 = resolve2(raw);
      if (match2) return match2;
      if (raw === "\u6697\u7EBF" && e.actor) return "\u6697\u7EBF \xB7 " + e.actor;
      return raw || "\u573A\u5916";
    };
    const hidden = (e) => !!e.fragment?.offstage || !prose.has(e.id) && (!!resolve2(e.fragment?.track) || /^暗线|^场外/.test(lane(e)) || !!e.decision || !!e.routine || !!e.response);
    return { lane, hidden, resolve: resolve2, declarations, prose };
  }
  function threads(v, tracks = storyTracks(v)) {
    const latest2 = /* @__PURE__ */ new Map();
    const planned = /* @__PURE__ */ new Map();
    for (const e of v.events) {
      const id2 = tracks.resolve(e.fragment?.track);
      if (id2 && tracks.hidden(e) && e.status === "success" && e.at <= v.through)
        latest2.set(id2, Math.max(e.at, latest2.get(id2) ?? 0));
    }
    for (const a of v.project.actions) {
      const id2 = tracks.resolve(a.fragment?.track);
      if (id2 && !tracks.prose.has(a.id) && a.at > v.through)
        planned.set(id2, Math.min(a.at, planned.get(id2) ?? Infinity));
    }
    return tracks.declarations.map((e) => ({
      id: e.id,
      name: e.name,
      last: latest2.get(e.id),
      next: planned.get(e.id),
      summary: e.summary?.slice(0, 100)
    })).sort((a, b) => (a.last ?? -1) - (b.last ?? -1));
  }

  // src/project/removal.ts
  function actionLinks(a, source, link) {
    const person = (id2, field3) => link("character", id2, source, field3);
    person(a.actor, "actor");
    if (a.duration && !a.fragment) link("thread", "\u884C\u52A8", source, "duration");
    for (const resource of a.uses ?? []) link("object", resource, source, "uses");
    function stateLinks(facts2, field3) {
      for (const [key2, value3] of Object.entries(facts2 ?? {})) {
        const path = field3 + "." + key2;
        if (key2.startsWith("\u4F4D\u7F6E/")) {
          person(key2.slice(3), path);
          if (typeof value3 === "string" && value3 !== "\u5728\u9014") link("location", value3, source, path);
        } else if (key2.startsWith("\u6301\u6709/")) {
          link("object", key2.slice(3), source, path);
          if (typeof value3 === "string") {
            if (value3.startsWith("faction:")) link("faction", value3.slice(8), source, path);
            else person(value3, path);
          }
        }
      }
    }
    stateLinks(a.sets, "sets");
    stateLinks(a.onFailure?.sets, "onFailure.sets");
    stateLinks(a.needs, "needs");
    stateLinks(a.expects, "expects");
    function fragment2(f, path) {
      if (!f) return;
      link("thread", f.track, source, path + ".track");
      if (f.relation) {
        person(f.relation[0], path + ".relation");
        person(f.relation[1], path + ".relation");
      }
    }
    fragment2(a.fragment, "fragment");
    function messages2(items, prefix2) {
      items?.forEach((m, i) => {
        const path = prefix2 + "messages[" + i + "].";
        person(m.to, path + "to");
        stateLinks(m.believes, path + "believes");
        person(m.memory?.trust?.person, path + "memory.trust.person");
        person(m.memory?.attitude?.person, path + "memory.attitude.person");
        fragment2(m.fragment, path + "fragment");
      });
    }
    messages2(a.messages, "");
    messages2(a.onFailure?.messages, "onFailure.");
  }
  function removeEntity(p, ref) {
    if (!entityRef.test(ref))
      throw Error("\u5220\u9664\u5B9E\u4F53\u987B\u7528\u5B8C\u6574\u5F15\u7528\uFF0C\u5982 character:\u4EBA\u7269ID\u3002\u8BF7\u5148\u7528 world_query \u6838\u5BF9 ref");
    const index = p.entities?.findIndex((e) => e.kind + ":" + e.id === ref) ?? -1;
    if (index < 0)
      throw Error("\u6CA1\u6709\u767B\u8BB0\u5B9E\u4F53 " + ref + '\u3002\u6D3E\u751F\u8282\u70B9\u8BF7\u7528 world_read({removal:"' + ref + '"}) \u6838\u5BF9\u5E76\u4FEE\u6B63\u6765\u6E90');
    p.entities.splice(index, 1);
    if (p.relations) p.relations = p.relations.filter((r) => r.from !== ref && r.to !== ref);
  }
  function entityBlockers(p, targets, registry, original2 = p) {
    const blockers = [];
    const { resolve: resolve2 } = threadNames(original2);
    const link = (kind, id2, source, field3) => {
      if (id2 === void 0) return;
      const ref = kind + ":" + (kind === "thread" ? resolve2(id2) ?? id2 : id2);
      if (targets.has(ref)) blockers.push({ ref, source, field: field3 });
    };
    for (const a of p.actions) actionLinks(a, "action:" + a.id, link);
    for (const r of p.rules) {
      actionLinks(r, "rule:" + r.id, link);
      link("character", r.trust?.person, "rule:" + r.id, "trust.person");
    }
    for (const g of p.goals) {
      const source = "goal:" + g.id;
      link("character", g.actor, source, "actor");
      link("character", g.trust?.person, source, "trust.person");
      link("thread", g.motive?.thread, source, "motive.thread");
    }
    for (const a of p.storyAnchors ?? []) {
      if ("actor" in a.condition) link("character", a.condition.actor, "anchor:" + a.id, "condition.actor");
      for (const track of a.tracks ?? []) link("thread", track, "anchor:" + a.id, "tracks");
    }
    p.assets.forEach((a, i) => {
      for (const l of a.links ?? [])
        link(l.kind === "person" ? "character" : l.kind, l.id, "asset:" + assetId(a, i), "links");
    });
    for (const domain of registry.domains) domain.entityLinks?.(p, link);
    return blockers;
  }

  // src/plugins/routines.ts
  var tick2 = external_exports.number().int().min(0).max(1e6);
  var routine = schema.shape.actions.element.omit({ choice: true, after: true, until: true, goal: true }).extend({
    id: id.max(120),
    every: tick2.positive(),
    end: tick2.optional()
  }).strict();
  var list = external_exports.array(routine).max(100);
  function definitions(p) {
    const pin = p.extensions?.routines;
    if (pin && pin.version !== "1") throw Error("\u65E5\u7A0B\u63D2\u4EF6\u7248\u672C\u4E0D\u7B26");
    return list.parse(pin?.data ?? []);
  }
  function edit(p, change) {
    const items = definitions(p);
    change(items);
    p.extensions ??= {};
    p.extensions.routines = { version: "1", data: items };
  }
  function routineState(event) {
    return event.issues.some((i) => i.kind === "interrupted") ? "interrupted" : event.status !== "success" ? "missed" : event.occupation ? "running" : "completed";
  }
  var labels = {
    interrupted: "\u4E2D\u65AD",
    missed: "\u672A\u6267\u884C",
    running: "\u8FDB\u884C\u4E2D",
    completed: "\u5DF2\u5B8C\u6210",
    scheduled: "\u5DF2\u5B89\u6392"
  };
  function schedule(view2, at = view2.through) {
    const history2 = /* @__PURE__ */ new Map();
    for (const event of view2.events) {
      if (!event.routine || event.at > at) continue;
      if (!history2.has(event.routine)) history2.set(event.routine, []);
      history2.get(event.routine).push(event);
    }
    return definitions(view2.project).filter((r) => r.at <= at || at === view2.through).map((r) => {
      const events = history2.get("routines:" + r.id) ?? [];
      const last = events.at(-1);
      const state = last ? routineState(last) : "scheduled";
      const next = r.at + Math.max(0, Math.floor((at - r.at) / r.every) + 1) * r.every;
      const due = next <= (r.end ?? 1e6) ? next : void 0;
      const detail = [
        r.actor ?? "\u73AF\u5883",
        labels[state],
        last && "T" + last.at,
        due !== void 0 ? "\u4E0B\u6B21 T" + due : "\u65E0\u540E\u7EED\u73ED\u6B21"
      ].filter(Boolean).join(" \xB7 ");
      return { r, events, last, state, due, detail };
    });
  }
  var routines = {
    id: "routines",
    appliesTo: (v, at) => !!v.project.extensions?.routines,
    nodes: ["routine"],
    entityLinks(p, link) {
      for (const r of definitions(p)) actionLinks(r, "routine:" + r.id, link);
    },
    commands: {
      "routine.put": operation(
        external_exports.object({ op: external_exports.literal("routine.put"), item: routine }).strict(),
        "routine.put(item:{id,at,every,end?,actor?,duration?,needs?,sets?,consume?,produce?,uses?,interruptWhen?,messages?,fragment?,priority?}) \u6BCF\u9694 every \u523B\u91CD\u590D\uFF0C\u9519\u8FC7\u4E0D\u8865\u3002\u65E0\u4EBA\u7269\u65F6\u53EF\u8BBE\u5929\u6C14\u6216\u8865\u7ED9",
        (p, c) => edit(p, (items) => put(items, c.item, byId))
      )
    },
    removals: { routine: (p, key2) => edit(p, (items) => removeById(items, key2)) },
    simulation: {
      version: "1",
      compile: (_, p) => definitions(p).map(({ id: id2, every, end, ...action2 }) => ({
        ...action2,
        id: "routines:" + id2,
        repeat: { every, end }
      }))
    },
    checks: {
      routine: condition(
        external_exports.object({
          kind: external_exports.literal("routine"),
          id,
          state: external_exports.enum(["running", "missed", "completed", "interrupted", "scheduled"]),
          at: tick2.optional()
        }).strict(),
        "routine(id,state,at?) \u6700\u8FD1\u73ED\u6B21 running/missed/completed/interrupted/scheduled",
        (v, c) => {
          const row2 = (c.at ?? v.through) <= v.through ? schedule(v, c.at).find((s) => s.r.id === c.id) : void 0;
          return { ok: row2?.state === c.state, actual: row2?.state, source: row2?.last?.id };
        }
      )
    },
    graph(view2, at, { add, edge }) {
      for (const { r, events, state, due, detail } of schedule(view2, at)) {
        const ref = add("routine", r.id, r.id, { ...r, next: due }, detail, r.at, state);
        if (r.actor) edge(add("character", r.actor), ref, "assigned");
        for (const e of events) edge(ref, "event:" + e.id, "occurrence", e.id);
      }
    },
    context: ({ view: view2 }) => {
      const rows2 = schedule(view2);
      const stopped = rows2.filter((x) => x.state === "interrupted" || x.state === "missed");
      return stopped.length ? [{ priority: 72, text: "\u65E5\u7A0B\u4E2D\u65AD\u6216\u9519\u8FC7 " + stopped.length + " \u9879\uFF0C\u53EF\u7528 world_query \u67E5 routine\u3002" }] : [];
    },
    panels: [
      {
        id: "routines",
        placement: "timeline",
        order: 47,
        title: "\u65E5\u7A0B",
        rows: (v) => schedule(v).map(({ r, last, detail }) => ({
          title: r.id,
          detail: detail + " \xB7 \u6BCF " + r.every + " \u523B",
          event: last?.id
        }))
      }
    ]
  };

  // src/plugins/opportunities.ts
  function turns(v, at = v.through) {
    const visible = v.events.filter((e) => e.at <= at);
    const success = new Set(visible.filter((e) => e.status === "success").map((e) => e.id));
    const written = /* @__PURE__ */ new Map();
    for (const p of v.project.passages)
      if (success.has(p.event)) for (const ref of [p.event, ...p.reveals]) written.set(ref, p.id);
    return visible.flatMap((e) => {
      if (!e.decision?.assessment || e.status === "expired") return [];
      const passage2 = written.get(e.id);
      const title2 = e.status === "failed" ? e.actor + "\u7684\u884C\u52A8\u53D7\u963B" : e.fragment?.title ?? e.decision.rule;
      const pursuit = e.decision.pursuit;
      const reason = e.status === "failed" ? e.issues.map((i) => i.key + " \xB7 " + (i.kind === "busy" ? "\u8D44\u6E90\u88AB\u5360\u7528" : "\u6761\u4EF6\u4E0D\u7B26")).join("\uFF0C") : pursuit?.changedFrom ? pursuit.changedFrom + " \u2192 " + e.decision.rule : pursuit ? "\u9636\u6BB5 " + pursuit.stage + "/" + pursuit.total : e.decision.assessment.sources.length ? "\u65B0\u6D88\u606F\u6539\u53D8\u4E86\u884C\u52A8\u9009\u62E9" : "\u4EBA\u7269\u6216\u52BF\u529B\u4E3B\u52A8\u91C7\u53D6\u884C\u52A8";
      return [
        {
          title: title2,
          detail: reason + " \xB7 " + (e.goal?.startsWith("agency:") ? e.goal.slice(7) : e.fragment?.track ?? e.actor),
          passage: passage2,
          event: e.id,
          at: e.at,
          state: passage2 ? "used" : "open",
          priority: pursuit?.changedFrom ? 4 : e.status === "failed" ? 3 : e.id.includes(":break-") || e.id.endsWith(":counter") ? 2 : 1
        }
      ];
    }).sort((a, b) => b.priority - a.priority || b.at - a.at);
  }
  var opportunities = {
    id: "opportunities",
    appliesTo: (v, at) => v.events.some((e) => e.at <= at && e.decision?.assessment),
    nodes: ["opportunity"],
    graph(v, at, { add, edge }) {
      for (const t of turns(v, at)) {
        const ref = add("opportunity", t.event, t.title, t, t.detail, t.at, t.state);
        edge("event:" + t.event, ref, "turn", t.event);
        if (t.passage) edge(ref, "passage:" + t.passage, "used");
      }
    },
    context: ({ view: view2 }) => {
      const count = turns(view2).filter((t) => t.state === "open").length;
      return count ? [
        {
          priority: 88,
          text: "\u672A\u5199\u5165\u6B63\u6587\u7684\u884C\u52A8\u8F6C\u6298 " + count + " \u4E2A\u3002\u53EF\u7528 world_query \u67E5\u8BE2 opportunity\uFF0Cstate=open\uFF0C\u5199\u5165\u524D\u6838\u5BF9\u89C6\u89D2\u3002"
        }
      ] : [];
    },
    panels: [
      {
        id: "opportunities",
        placement: "attention",
        order: 15,
        title: "\u6697\u7EBF",
        rows: (v) => turns(v).filter((t) => !t.passage).map((t) => ({ title: "T" + t.at + " \xB7 " + t.title, detail: t.detail, event: t.event }))
      }
    ]
  };

  // src/plugins/society.ts
  var name = id.max(60);
  var tick3 = external_exports.number().int().min(0).max(1e6);
  var window2 = { at: tick3, until: tick3 };
  var member = external_exports.object({ actor: name, role: name, at: tick3.default(0), until: tick3.default(1e6) }).strict();
  var faction = external_exports.object({ id: name, purpose: id, members: external_exports.array(member).min(1).max(100) }).strict();
  var report = external_exports.object({
    id: name,
    faction: name,
    actor: name,
    role: name,
    via: id,
    key: id,
    channel: id,
    delay: tick3,
    ...window2,
    trust: external_exports.object({ person: id, min: external_exports.number().int().min(-100).max(100) }).strict().optional()
  }).strict();
  var score = external_exports.number().int().min(1).max(100);
  var audit = external_exports.object({ id: name, actor: name, report: name, via: id, reward: score, penalty: score, ...window2 }).strict();
  var definition = external_exports.object({
    factions: external_exports.array(faction).max(100),
    reports: external_exports.array(report).max(250),
    audits: external_exports.array(audit).max(250)
  }).strict();
  var version = "1";
  function read(p) {
    const pin = p.extensions?.society;
    if (pin && pin.version !== version) throw Error("\u52BF\u529B\u63D2\u4EF6\u7248\u672C\u4E0D\u7B26");
    return definition.parse(pin ? pin.data : { factions: [], reports: [], audits: [] });
  }
  function edit2(p, update) {
    const data = read(p);
    update(data);
    p.extensions ??= {};
    p.extensions.society = { version, data };
  }
  var active = (m, at) => m.at <= at && m.until >= at;
  var delivery = (r, actor) => "society:send:" + r.length + ":" + r + ":" + actor;
  var verify = (id2) => "society:check:" + id2;
  function compile(raw) {
    const { factions, reports, audits } = definition.parse(raw);
    for (const list3 of [factions, reports, audits])
      if (new Set(list3.map((t) => t.id)).size !== list3.length) throw Error("\u52BF\u529B\u3001\u5185\u62A5\u6216\u6838\u5BF9\u7F16\u53F7\u91CD\u590D");
    for (const f of factions) {
      if (new Set(f.members.map((m) => m.actor)).size !== f.members.length || f.members.some((m) => m.until < m.at))
        throw Error("\u6210\u5458\u91CD\u590D\u6216\u4EFB\u671F\u65E0\u6548 " + f.id);
    }
    const messages2 = reports.flatMap((r) => {
      const group2 = factions.find((f) => f.id === r.faction);
      const sender = group2?.members.find((m) => m.actor === r.actor);
      if (!group2 || !sender) throw Error("\u53D1\u4FE1\u4EBA\u4E0D\u5C5E\u4E8E\u8BE5\u52BF\u529B " + r.id);
      const recipients = group2.members.flatMap((m) => {
        if (m.role !== r.role || m.actor === r.actor) return [];
        const at = Math.max(sender.at, m.at, r.at), until = Math.min(sender.until, m.until, r.until);
        if (at > until) return [];
        return [
          {
            id: delivery(r.id, m.actor),
            actor: r.actor,
            at,
            until,
            reaction: {
              kind: "forward",
              via: r.via,
              key: r.key,
              channel: r.channel,
              delay: r.delay,
              to: [m.actor],
              trust: r.trust
            },
            fragment: {
              track: r.faction,
              title: r.actor + "\u4F20\u4FE1\u7ED9" + m.actor,
              detail: r.channel + " \xB7 " + r.key
            }
          }
        ];
      });
      if (!recipients.length) throw Error("\u4EFB\u671F\u5185\u6CA1\u6709\u7B26\u5408\u804C\u8D23\u7684\u6536\u4EF6\u4EBA " + r.id);
      return recipients;
    });
    const verifications = audits.map((a) => {
      const r = reports.find((r2) => r2.id === a.report);
      if (!r) throw Error("\u6838\u5BF9\u7F3A\u5C11\u5185\u62A5 " + a.id);
      return {
        id: verify(a.id),
        actor: a.actor,
        at: a.at,
        until: a.until,
        reaction: {
          kind: "verify",
          key: r.key,
          via: a.via,
          source: delivery(a.report, a.actor),
          reward: a.reward,
          penalty: a.penalty
        },
        fragment: { track: r.faction, title: a.actor + "\u6838\u5BF9" + r.key, detail: a.via + " \xB7 " + r.channel }
      };
    });
    return [...messages2, ...verifications];
  }
  function status(view2, at = view2.through) {
    const data = read(view2.project);
    const events = new Map(view2.events.filter((e) => e.at <= at).map((e) => [e.id, e]));
    const rows2 = compile(data).flatMap((a) => {
      if (a.reaction.kind !== "forward" || a.at > at && at < view2.through) return [];
      const event = events.get(a.id);
      const arrival = event?.status === "success" ? event.at + a.reaction.delay : void 0;
      const state = arrival !== void 0 ? arrival <= at ? "\u5DF2\u9001\u8FBE" : "\u4F20\u9012\u4E2D" : event ? "\u5DF2\u8FC7\u671F" : a.at > at ? "\u672A\u5F00\u59CB" : "\u5F85\u8F6C\u8FF0";
      return [
        {
          id: a.id,
          actor: a.actor,
          to: a.reaction.to[0],
          group: a.fragment.track,
          key: a.reaction.key,
          state,
          arrival,
          event: event?.id
        }
      ];
    });
    return { ...data, rows: rows2 };
  }
  function opinions(view2, at) {
    const actors = new Set(
      view2.events.flatMap(
        (e) => e.messages.filter((m) => m.memory?.trust && e.at + (m.delay ?? 0) <= at).map((m) => m.to)
      )
    );
    return [...actors].flatMap(
      (actor) => [...trustHistory(received(view2.events, actor, at))].map(([person, value3]) => ({
        actor,
        person,
        ...value3
      }))
    );
  }
  var society = {
    id: "society",
    appliesTo: (v, at) => !!v.project.extensions?.society || v.events.some(
      (e) => e.at <= at && e.messages.some((m) => m.memory?.trust && e.at + (m.delay ?? 0) <= at)
    ),
    nodes: ["faction", "dispatch", "trust"],
    entityLinks(p, link) {
      if (!p.extensions?.society) return;
      const { factions, reports, audits } = read(p);
      for (const f of factions) {
        link("faction", f.id, "faction:" + f.id, "faction.put");
        for (const m of f.members) link("character", m.actor, "faction:" + f.id, "members.actor");
      }
      for (const r of reports) {
        link("character", r.actor, "dispatch:" + r.id, "actor");
        link("character", r.trust?.person, "dispatch:" + r.id, "trust.person");
        link("faction", r.faction, "dispatch:" + r.id, "faction");
        link("thread", r.faction, "dispatch:" + r.id, "faction");
      }
      for (const a of audits) link("character", a.actor, "verify:" + a.id, "actor");
    },
    commands: {
      "member.remove": operation(
        external_exports.object({ op: external_exports.literal("member.remove"), faction: name, actor: name }).strict(),
        "member.remove(faction,actor) \u7EA0\u6B63\u9519\u8BEF\u4EFB\u804C\uFF0C\u4FDD\u7559\u5176\u4F59\u6210\u5458\u3002\u6700\u540E\u4E00\u4EBA\u8BF7\u5148\u8865\u4E0A\u6B63\u786E\u6210\u5458\uFF0C\u6216\u660E\u786E\u79FB\u9664\u6574\u5F20\u6210\u5458\u8868\u3002",
        (p, c) => edit2(p, (d) => {
          const group2 = d.factions.find((f) => f.id === c.faction);
          if (!group2 || !group2.members.some((m) => m.actor === c.actor))
            throw Error("\u4EFB\u804C\u8BB0\u5F55\u4E0D\u5B58\u5728 " + c.actor);
          if (group2.members.length === 1)
            throw Error("\u4E0D\u80FD\u6E05\u7A7A\u6210\u5458\u8868\uFF0C\u8BF7\u7528 faction.put \u66F4\u6B63\u6216 remove \u7684 faction \u79FB\u9664\u8BE5\u8868");
          group2.members = group2.members.filter((m) => m.actor !== c.actor);
        })
      ),
      "faction.put": operation(
        external_exports.object({ op: external_exports.literal("faction.put"), item: faction }).strict(),
        "faction.put(item:{id,purpose,members:[{actor,role,at?,until?}]}) \u79FB\u9664\u4EFB\u804C\u7528\u76F8\u540C id \u91CD\u5199\u6210\u5458\u8868\u3002remove \u7684 faction \u53EA\u5220\u7EC4\u7EC7\u6210\u5458\u8868\uFF0C\u52BF\u529B\u6863\u6848\u53E6\u7528 entity \u548C faction:\u52BF\u529BID\u3002",
        (p, c) => edit2(p, (d) => put(d.factions, c.item, byId))
      ),
      "dispatch.put": operation(
        external_exports.object({ op: external_exports.literal("dispatch.put"), item: report }).strict(),
        "dispatch.put(item:{id,faction,actor,role,via,key,channel,delay,at,until,trust?}) \u6210\u5458\u4ECE via \u6536\u5230\u540E\u5411\u6307\u5B9A\u804C\u8D23\u8F6C\u8FF0\u5355\u4E2A\u5C5E\u6027",
        (p, c) => edit2(p, (d) => put(d.reports, c.item, byId))
      ),
      "verify.put": operation(
        external_exports.object({ op: external_exports.literal("verify.put"), item: audit }).strict(),
        "verify.put(item:{id,actor,report,via,reward,penalty,at,until}) \u6536\u4EF6\u4EBA\u6309\u540E\u7EED\u6E20\u9053\u6838\u5BF9\u5185\u62A5\uFF0C\u5956\u60E9\u4E3A\u6B63\u6570",
        (p, c) => edit2(p, (d) => put(d.audits, c.item, byId))
      )
    },
    removals: {
      faction: (p, id2) => edit2(p, (d) => removeById(d.factions, id2)),
      dispatch: (p, id2) => edit2(p, (d) => removeById(d.reports, id2)),
      verify: (p, id2) => edit2(p, (d) => removeById(d.audits, id2))
    },
    simulation: { version, compile },
    checks: {
      delivered: condition(
        external_exports.object({ kind: external_exports.literal("delivered"), report: name, actor: name }).strict(),
        "delivered(report,actor) \u5185\u62A5\u5DF2\u9001\u8FBE",
        (v, c) => {
          const row2 = status(v).rows.find((r) => r.id === delivery(c.report, c.actor));
          return {
            ok: row2?.state === "\u5DF2\u9001\u8FBE",
            actual: row2?.state ?? "\u65E0\u6B64\u6295\u9012",
            source: row2?.event,
            at: row2?.arrival
          };
        }
      ),
      trust: condition(
        external_exports.object({
          kind: external_exports.literal("trust"),
          actor: id,
          person: id,
          min: external_exports.number().int().min(-100).max(100),
          max: external_exports.number().int().min(-100).max(100).default(100)
        }).strict(),
        "trust(actor,person,min,max?) \u6709\u8BC1\u636E\u7684\u5B9A\u5411\u4FE1\u4EFB\u533A\u95F4",
        (v, c) => {
          const entry = trustHistory(received(v.events, c.actor, v.through)).get(c.person);
          return {
            ok: !!entry && entry.score >= c.min && entry.score <= c.max,
            actual: entry?.score ?? null,
            sources: entry?.sources
          };
        }
      )
    },
    graph(v, at, { add, edge }) {
      const { factions, rows: rows2 } = status(v, at);
      for (const f of factions) {
        const members = f.members.filter((m) => active(m, at));
        const ref = add("faction", f.id, f.id, { ...f, members }, f.purpose);
        for (const m of members) edge(add("character", m.actor), ref, "member");
      }
      for (const row2 of rows2) {
        const node = add("dispatch", row2.id, row2.key, row2, row2.actor + " \u2192 " + row2.to, void 0, row2.state);
        edge("faction:" + row2.group, node, "dispatch");
        edge(add("character", row2.actor), node, "sender");
        edge(node, add("character", row2.to), "recipient");
        if (row2.event) edge(node, "event:" + row2.event, "outcome");
      }
      for (const t of opinions(v, at)) {
        const ref = add(
          "trust",
          JSON.stringify([t.actor, t.person]),
          t.actor + " \u2192 " + t.person,
          t,
          String(t.score)
        );
        edge(add("character", t.actor), ref, "opinion");
        edge(ref, add("character", t.person), "about");
        for (const event of t.sources) edge("event:" + event, ref, "evidence", event);
      }
    },
    context: ({ view: view2 }) => {
      const { factions, rows: rows2 } = status(view2);
      return factions.length ? [
        {
          priority: 64,
          text: "\u52BF\u529B " + factions.length + "\uFF0C\u5F85\u8F6C\u8FF0 " + rows2.filter((r) => r.state === "\u5F85\u8F6C\u8FF0").length + "\uFF0C\u4F20\u9012\u4E2D " + rows2.filter((r) => r.state === "\u4F20\u9012\u4E2D").length + "\u3002"
        }
      ] : [];
    },
    panels: [
      {
        id: "society",
        title: "\u52BF\u529B",
        order: 52,
        rows: (v) => {
          const { factions, rows: rows2 } = status(v);
          return [
            ...factions.map((f) => ({
              title: f.id + " \xB7 " + f.purpose,
              detail: f.members.filter((m) => active(m, v.through)).map((m) => m.actor + "\uFF08" + m.role + "\uFF09").join("\u3001") || "\u6682\u65E0\u5728\u4EFB\u6210\u5458"
            })),
            ...rows2.map((r) => ({
              title: r.group + " \xB7 " + r.state,
              detail: r.actor + " \u2192 " + r.to + " \xB7 " + r.key + (r.arrival === void 0 ? "" : " \xB7 T" + r.arrival + " \u9001\u8FBE"),
              event: r.event
            })),
            ...opinions(v, v.through).map((t) => ({
              title: t.actor + " \u5BF9 " + t.person + " \u7684\u4FE1\u4EFB " + t.score,
              detail: t.sources.length + " \u6761\u4F9D\u636E",
              event: t.sources.at(-1)
            }))
          ];
        }
      }
    ]
  };
  function mandate(p, faction2, actor, at, until) {
    const member2 = read(p).factions.find((f) => f.id === faction2)?.members.find((m) => m.actor === actor);
    if (!member2 || member2.at > at || member2.until < until)
      throw Error("\u884C\u52A8\u8D85\u51FA\u6210\u5458\u4EFB\u671F " + actor + " / " + faction2);
    return member2;
  }

  // src/plugins/agency.ts
  var weights = external_exports.record(id, external_exports.number().int().min(0).max(100));
  var profile = external_exports.object({ id, values: weights, fears: weights, limits: external_exports.array(id).max(64) }).strict();
  var tick4 = external_exports.number().int().min(0).max(1e6);
  var factors = external_exports.object({ benefits: external_exports.array(id).max(32), risks: external_exports.array(id).max(32) }).strict();
  var drive = factors.extend({
    id: id.max(120),
    actor: id,
    faction: id.optional(),
    at: tick4,
    until: tick4,
    when: schema.shape.goals.element.shape.target,
    target: schema.shape.goals.element.shape.target,
    commitment,
    trust: schema.shape.goals.element.shape.trust
  }).strict();
  var shape = external_exports.object({ profiles: external_exports.array(profile).max(300), drives: external_exports.array(drive).max(100) }).strict();
  function agencyData(p) {
    const pin = p.extensions?.agency;
    if (pin && pin.version !== "1") throw Error("\u52A8\u673A\u7248\u672C\u4E0D\u7B26");
    const data = shape.parse(pin ? pin.data : { profiles: [], drives: [] });
    for (const items of [data.profiles, data.drives])
      if (new Set(items.map((v) => v.id)).size !== items.length) throw Error("\u6027\u683C\u6216\u503E\u5411\u91CD\u590D");
    return data;
  }
  function edit3(p, update) {
    const data = agencyData(p);
    update(data);
    p.extensions ??= {};
    p.extensions.agency = { version: "1", data };
  }
  function weigh(data, actor, faction2, terms) {
    const person = data.profiles.find((p) => p.id === actor);
    if (!person) throw Error("\u7F3A\u5C11\u4EBA\u7269\u504F\u597D " + actor);
    const group2 = faction2 ? data.profiles.find((p) => p.id === "faction:" + faction2) : void 0;
    const owners = group2 ? [person, group2] : [person];
    const sum = (kind, tags) => Object.fromEntries(
      tags.map((k) => [k, owners.reduce((n, p) => n + (Object.hasOwn(p[kind], k) ? p[kind][k] : 0), 0)])
    );
    const veto = owners.flatMap((o) => o.limits).find((t) => terms.risks.includes(t) || terms.benefits.includes(t));
    return { gains: sum("values", terms.benefits), fears: sum("fears", terms.risks), veto };
  }
  function compile2(p) {
    const data = agencyData(p);
    return data.drives.map((d) => {
      if (d.faction) mandate(p, d.faction, d.actor, d.at, d.until);
      return {
        id: "agency:" + d.id,
        actor: d.actor,
        at: d.at,
        until: d.until,
        expects: d.when,
        policy: {
          ...weigh(data, d.actor, d.faction, d),
          target: d.target,
          trust: d.trust,
          ...d.commitment && { commitment: d.commitment }
        }
      };
    });
  }
  var label = {
    withdrawn: "\u5DF2\u64A4\u56DE",
    early: "\u5C1A\u672A\u5F00\u59CB",
    expired: "\u5DF2\u8FC7\u671F",
    veto: "\u89E6\u53CA\u5E95\u7EBF",
    unaware: "\u7F3A\u5C11\u89E6\u53D1\u8BA4\u77E5",
    satisfied: "\u81EA\u8BA4\u8FBE\u6210",
    distrust: "\u4FE1\u4EFB\u4E0D\u8DB3",
    active: "\u5DF2\u5F62\u6210\u76EE\u6807",
    averse: "\u98CE\u9669\u8FC7\u9AD8",
    blocked: "\u6CA1\u6709\u53EF\u884C\u8BA1\u5212"
  };
  function drivesAt(view2, at = view2.through) {
    const p = view2.project;
    const events = view2.events.filter((e) => e.at <= at).map((e) => ({ ...e, messages: e.messages.filter((m) => e.at + (m.delay ?? 0) <= at) }));
    return compile2(p).filter((a) => a.at <= at || at === view2.through).map((a) => {
      const score2 = assess(a, events, at);
      const next = score2.state === "active" ? plan(
        p,
        events,
        {
          id: a.id,
          actor: a.actor,
          at: a.at,
          until: a.until,
          target: score2.pursuit?.target ?? a.policy.target
        },
        at + 1
      ) : void 0;
      const latest2 = events.filter((e) => e.goal === a.id).at(-1);
      const state = next && next.state !== "planned" ? "blocked" : score2.state;
      return {
        id: a.id.slice(7),
        actor: a.actor,
        policy: a.policy,
        when: a.expects,
        until: a.until,
        ...score2,
        state,
        steps: next?.steps ?? [],
        ...score2.pursuit && {
          revision: latest2?.decision?.pursuit?.changedFrom,
          rule: latest2?.decision?.rule,
          planTrust: next?.trust
        },
        event: latest2?.id
      };
    });
  }
  var agency = {
    id: "agency",
    appliesTo: (v, at) => !!v.project.extensions?.agency,
    nodes: ["profile", "drive"],
    entityLinks(p, link) {
      if (!p.extensions?.agency) return;
      const { profiles, drives: drives2 } = agencyData(p);
      for (const a of profiles) {
        const group2 = a.id.startsWith("faction:");
        link(group2 ? "faction" : "character", group2 ? a.id.slice(8) : a.id, "profile:" + a.id, "id");
      }
      for (const d of drives2) {
        const source = "drive:" + d.id;
        link("character", d.actor, source, "actor");
        link("character", d.trust?.person, source, "trust.person");
        link("faction", d.faction, source, "faction");
        link("thread", d.commitment?.thread, source, "commitment.thread");
      }
    },
    commands: {
      "profile.put": operation(
        external_exports.object({ op: external_exports.literal("profile.put"), item: profile }).strict(),
        "profile.put(item:{id,values:{\u6807\u7B7E:0..100},fears:{\u6807\u7B7E:0..100},limits:[\u6807\u7B7E]}) id \u7528\u4EBA\u7269\u540D\u6216 faction:\u52BF\u529B\u540D",
        (p, c) => edit3(p, (d) => put(d.profiles, c.item, byId))
      ),
      "drive.put": operation(
        external_exports.object({ op: external_exports.literal("drive.put"), item: drive }).strict(),
        "drive.put(item:{id,actor,faction?,at,until,when,target,benefits:[\u6807\u7B7E],risks:[\u6807\u7B7E],trust?,commitment?:{thread,milestones:[\u4E8B\u5B9E\u96C6],withdrawVia?}}) when \u89E6\u53D1\u52A8\u673A\uFF0C\u914D\u5957 rule.put\u3002\u6301\u7EED\u52A8\u673A\u9996\u6B21\u884C\u52A8\u540E\u6309\u9636\u6BB5\u8FFD\u6C42\u76EE\u6807",
        (p, c) => edit3(p, (d) => put(d.drives, c.item, byId))
      )
    },
    removals: {
      drive: (p, id2) => edit3(p, (d) => removeById(d.drives, id2)),
      profile: (p, id2) => edit3(p, (d) => removeById(d.profiles, id2))
    },
    simulation: { version: "1", compile: (_, p) => compile2(p) },
    checks: {
      drive: condition(
        external_exports.object({
          kind: external_exports.literal("drive"),
          id,
          stage: external_exports.number().int().positive().optional(),
          state: external_exports.enum([
            "withdrawn",
            "active",
            "blocked",
            "unaware",
            "distrust",
            "satisfied",
            "veto",
            "expired",
            "averse",
            "early"
          ])
        }).strict(),
        "drive(id,state,stage?) withdrawn/active/blocked/unaware/distrust/satisfied/veto/expired/averse/early",
        (v, c) => {
          const item = drivesAt(v).find((d) => d.id === c.id);
          return {
            ok: item?.state === c.state && (c.stage === void 0 || c.stage === item?.pursuit?.stage),
            actual: item?.state,
            stage: item?.pursuit?.stage,
            score: item?.score,
            source: item?.event
          };
        }
      )
    },
    graph(v, at, { add, edge }) {
      const data = agencyData(v.project);
      for (const p of data.profiles) {
        const ref = add("profile", p.id, p.id, p);
        edge(p.id.startsWith("faction:") ? p.id : add("character", p.id), ref, "values");
      }
      for (const d of drivesAt(v, at)) {
        const summary = [
          label[d.state],
          d.pursuit && "\u9636\u6BB5 " + d.pursuit.stage + "/" + d.pursuit.total,
          d.revision && "\u6539\u9053 " + d.revision + " \u2192 " + d.rule,
          d.steps.join(" \u2192 ")
        ].filter(Boolean).join(" \xB7 ");
        const ref = add("drive", d.id, d.id, d, summary, void 0, d.state);
        if (d.pursuit) {
          edge(ref, add("thread", d.pursuit.thread), "pursues");
          for (const check2 of [...d.checks, ...d.planTrust ?? []])
            for (const source of check2.sources) edge("event:" + source, ref, "trust", source);
        }
        edge("profile:" + d.actor, ref, "motivates");
        const faction2 = data.drives.find((r) => r.id === d.id)?.faction;
        if (faction2) edge("faction:" + faction2, ref, "strategy");
        for (const source of d.assessment.sources) edge("event:" + source, ref, "trigger", source);
        for (const e of v.events)
          if (e.at <= at && e.goal === "agency:" + d.id) edge(ref, "event:" + e.id, "attempt", e.id);
      }
    },
    panels: [
      {
        id: "drives",
        title: "\u52A8\u673A",
        order: 51,
        rows: (v) => drivesAt(v).map((d) => ({
          title: d.actor + " \xB7 " + d.id + " \xB7 " + label[d.state],
          detail: [
            "\u53D6\u820D\u5F97\u5206 " + d.score + " \xB7 \u622A\u6B62 T" + d.until,
            d.policy.veto ? "\u5E95\u7EBF \xB7 " + d.policy.veto : "",
            d.pursuit && d.pursuit.thread + " \xB7 \u9636\u6BB5 " + d.pursuit.stage + "/" + d.pursuit.total,
            d.revision && "\u8C03\u6574\u8BA1\u5212 \xB7 " + d.revision + " \u2192 " + d.rule,
            d.steps.join(" \u2192 ")
          ].filter(Boolean).join("\n"),
          event: d.event
        }))
      }
    ]
  };

  // src/plugins/diplomacy.ts
  var name2 = id.max(60);
  var party2 = external_exports.object({ actor: name2, faction: name2.optional(), give: name2 }).strict();
  var deal = external_exports.object({
    id: name2,
    from: party2,
    to: party2,
    extra: name2.optional(),
    at: tick4,
    until: tick4,
    delay: tick4,
    minimum: external_exports.number().int().min(-100).max(100),
    bluff: external_exports.boolean().optional(),
    breakWhen: schema.shape.goals.element.shape.target.optional()
  }).strict();
  var stock = external_exports.object({ id: name2, owner: name2 }).strict();
  var shape2 = external_exports.object({ deals: external_exports.array(deal).max(100), stocks: external_exports.array(stock).max(200) }).strict();
  var owns = (key2) => "\u6301\u6709/" + key2;
  var alliance = (key2) => "\u540C\u76DF/" + key2;
  var holder = (p) => p.faction ? "faction:" + p.faction : p.actor;
  function read2(p) {
    const pin = p.extensions?.diplomacy;
    if (pin && pin.version !== "1") throw Error("\u534F\u5546\u7248\u672C\u4E0D\u7B26");
    const data = shape2.parse(pin ? pin.data : { deals: [], stocks: [] });
    for (const list3 of [data.deals, data.stocks])
      if (new Set(list3.map((t) => t.id)).size !== list3.length) throw Error("\u8D44\u6E90\u6216\u534F\u8BAE\u7F16\u53F7\u91CD\u590D");
    return data;
  }
  function edit4(p, update) {
    const d = read2(p);
    update(d);
    p.extensions ??= {};
    p.extensions.diplomacy = { version: "1", data: d };
    for (const s of d.stocks)
      p.domains[owns(s.id)] = [.../* @__PURE__ */ new Set([s.owner, ...d.deals.flatMap((t) => [holder(t.from), holder(t.to)])])];
    for (const t of d.deals) p.domains[alliance(t.id)] = [true, false];
  }
  var prefix = (d) => "diplomacy:" + d.id.length + ":" + d.id + ":";
  function compile3(p) {
    const data = read2(p), profiles = agencyData(p);
    const actions = data.stocks.map((s) => ({
      id: "diplomacy:stock:" + s.id,
      at: 0,
      sets: { [owns(s.id)]: s.owner },
      messages: [
        ...new Map(
          data.deals.flatMap(
            (d) => [d.from, d.to].filter((t) => holder(t) === s.owner).map((t) => [t.actor, t.faction ? mandate(p, t.faction, t.actor, d.at, d.until).at : 0])
          )
        )
      ].map(([to, delay]) => ({ to, delay, via: "\u521D\u59CB\u5E93\u5B58", believes: { [owns(s.id)]: s.owner } }))
    }));
    for (const d of data.deals) {
      const { from: a, to: b, extra, at, until, delay } = d;
      const keys = [a.give, b.give, ...extra ? [extra] : []];
      if (a.actor === b.actor || holder(a) === holder(b) || at >= until || new Set(keys).size !== keys.length || keys.some((k) => !data.stocks.some((s) => s.id === k)))
        throw Error("\u4EA4\u6613\u53CC\u65B9\u3001\u65F6\u95F4\u6216\u8D44\u6E90\u65E0\u6548 " + d.id);
      for (const party3 of [a, b]) if (party3.faction) mandate(p, party3.faction, party3.actor, at, until);
      const key2 = prefix(d);
      const initiate = key2 + "offer";
      const terms = (party3, benefits, risks) => weigh(profiles, party3.actor, party3.faction, { benefits, risks });
      const frag = (title2) => ({ track: d.id, title: title2, detail: a.give + " \u2194 " + b.give });
      const via = "\u534F\u5546/" + d.id;
      const proposal = {
        to: b.actor,
        via,
        delay,
        believes: { [owns(a.give)]: holder(a) },
        memory: { note: a.actor + "\u63D0\u8BAE\u7528" + a.give + "\u4EA4\u6362" + b.give }
      };
      actions.push({
        id: initiate,
        actor: a.actor,
        at,
        until,
        expects: d.bluff ? void 0 : { [owns(a.give)]: holder(a) },
        policy: terms(a, [b.give, "\u7ED3\u76DF"], [a.give, ...d.bluff ? ["\u6B3A\u9A97"] : []]),
        messages: [proposal],
        fragment: frag(a.actor + (d.bluff ? "\u865A\u62A5\u7B79\u7801" : "\u63D0\u51FA\u4EA4\u6362"))
      });
      const answer = (id2, actor, other, notice, title2, choice, benefits, risks, base2 = 0) => ({
        id: key2 + id2,
        actor: actor.actor,
        at,
        until,
        priority: base2,
        choice: key2 + choice,
        policy: {
          ...terms(actor, benefits, risks),
          notice,
          ...base2 ? {} : { trust: { person: other.actor, min: d.minimum } }
        },
        fragment: frag(actor.actor + title2)
      });
      const reject = (id2, actor, other, notice, choice) => {
        actions.push({
          ...answer(id2, actor, other, notice, "\u62D2\u7EDD\u4EA4\u6613", choice, ["\u4FDD\u7559"], [], 1),
          messages: [{ to: other.actor, via, delay, memory: { note: actor.actor + "\u62D2\u7EDD\u4EA4\u6613" } }]
        });
      };
      const settle2 = (id2, actor, other, notice, choice, premium) => {
        const give = [a.give, ...premium ? [premium] : []];
        const needs = Object.fromEntries([...give.map((k) => [owns(k), holder(a)]), [owns(b.give), holder(b)]]);
        const sets = {
          ...Object.fromEntries([...give.map((k) => [owns(k), holder(b)]), [owns(b.give), holder(a)]]),
          [alliance(d.id)]: true
        };
        const decision = answer(
          id2,
          actor,
          other,
          notice,
          "\u786E\u8BA4\u4EA4\u6362\u5E76\u7ED3\u76DF",
          choice,
          actor === b ? ["\u7ED3\u76DF", a.give] : ["\u7ED3\u76DF", b.give],
          actor === b ? [b.give] : give
        );
        actions.push({
          ...decision,
          needs,
          sets,
          messages: [a, b].map((side) => ({
            to: side.actor,
            via,
            believes: sets,
            memory: { note: "\u4EA4\u6362\u5B8C\u6210\uFF0C\u7F14\u7ED3\u540C\u76DF", trust: { person: side === a ? b.actor : a.actor, delta: 15 } }
          })),
          onFailure: {
            messages: [a, b].map((side) => ({
              to: side.actor,
              via,
              memory: {
                note: "\u4EA4\u5272\u672A\u80FD\u5B8C\u6210",
                ...side === b && d.bluff ? { trust: { person: a.actor, delta: -30 } } : {}
              }
            }))
          }
        });
        if (d.breakWhen)
          actions.push({
            id: key2 + "break-" + id2,
            actor: a.actor,
            at,
            until,
            policy: { ...terms(a, ["\u80CC\u7EA6"], ["\u80CC\u7EA6"]), notice: key2 + id2 },
            expects: d.breakWhen,
            needs: { [alliance(d.id)]: true },
            sets: { [alliance(d.id)]: false },
            fragment: frag(a.actor + "\u80CC\u5F03\u76DF\u7EA6"),
            messages: [a, b].map((side) => ({
              to: side.actor,
              via,
              delay: side === a ? 0 : delay,
              believes: { [alliance(d.id)]: false },
              memory: { note: "\u76DF\u7EA6\u7834\u88C2", ...side === b ? { trust: { person: a.actor, delta: -50 } } : {} }
            }))
          });
      };
      settle2("accept", b, a, initiate, "response");
      reject("reject", b, a, initiate, "response");
      if (extra) {
        actions.push({
          ...answer(
            "counter",
            b,
            a,
            initiate,
            "\u8981\u6C42\u8FFD\u52A0" + extra,
            "response",
            ["\u7ED3\u76DF", a.give, extra],
            [b.give, "\u62D6\u5EF6"]
          ),
          messages: [{ to: a.actor, via, delay, memory: { note: b.actor + "\u8981\u6C42\u8FFD\u52A0" + extra } }]
        });
        settle2("agree", a, b, key2 + "counter", "final", extra);
        reject("decline", a, b, key2 + "counter", "final");
      }
    }
    return actions;
  }
  function dealsAt(v, at = v.through) {
    return read2(v.project).deals.filter((d) => d.at <= at || at === v.through).map((d) => {
      const path = v.events.filter(
        (e) => e.at <= at && ["offer", "accept", "counter", "agree", "reject", "decline", "break-accept", "break-agree"].some(
          (phase2) => e.id === prefix(d) + phase2
        )
      );
      const last = path.filter((e) => !(e.status === "expired" && e.id.startsWith(prefix(d) + "break-"))).at(-1);
      const phase = last?.id.slice(prefix(d).length);
      const state = last?.status === "failed" ? "failed" : last?.status === "expired" ? "expired" : phase?.startsWith("break-") ? "broken" : phase === "accept" || phase === "agree" ? "allied" : phase === "decline" || phase === "reject" ? "rejected" : at > d.until ? "expired" : phase === "counter" ? "counter" : phase === "offer" ? "offered" : "waiting";
      return { deal: d, state, source: last?.id, events: path.map((e) => e.id) };
    });
  }
  var dealLabel = {
    failed: "\u4EA4\u5272\u5931\u8D25",
    expired: "\u5DF2\u8FC7\u671F",
    broken: "\u5DF2\u80CC\u7EA6",
    allied: "\u5DF2\u7ED3\u76DF",
    rejected: "\u5DF2\u62D2\u7EDD",
    counter: "\u8981\u6C42\u52A0\u4EF7",
    offered: "\u5DF2\u63D0\u8BAE",
    waiting: "\u5F85\u63D0\u8BAE"
  };
  var diplomacy = {
    id: "diplomacy",
    appliesTo: (v, at) => !!v.project.extensions?.diplomacy,
    nodes: ["deal", "holding"],
    entityLinks(p, link) {
      if (!p.extensions?.diplomacy) return;
      const { stocks, deals } = read2(p);
      for (const s of stocks) {
        const group2 = s.owner.startsWith("faction:");
        link(group2 ? "faction" : "character", group2 ? s.owner.slice(8) : s.owner, "stock:" + s.id, "owner");
        link("object", s.id, "stock:" + s.id, "id");
      }
      for (const d of deals) {
        link("thread", d.id, "deal:" + d.id, "id");
        for (const side of ["from", "to"]) {
          link("character", d[side].actor, "deal:" + d.id, side + ".actor");
          link("faction", d[side].faction, "deal:" + d.id, side + ".faction");
        }
      }
    },
    commands: {
      "stock.put": operation(
        external_exports.object({ op: external_exports.literal("stock.put"), item: stock }).strict(),
        "stock.put(item:{id,owner}) \u552F\u4E00\u8D44\u6E90\u521D\u59CB\u5F52\u5C5E\uFF0C\u7EC4\u7EC7\u7528 faction:\u52BF\u529B\u540D",
        (p, c) => edit4(p, (d) => put(d.stocks, c.item, byId))
      ),
      "deal.put": operation(
        external_exports.object({ op: external_exports.literal("deal.put"), item: deal }).strict(),
        "deal.put(item:{id,from,to,extra?,at,until,delay,minimum,bluff?,breakWhen?}) \u53CC\u65B9 {actor,faction?,give}\uFF0Cprofile \u6309\u8D44\u6E90\u540D\u53CA\u7ED3\u76DF\u3001\u4FDD\u7559\u3001\u80CC\u7EA6\u3001\u62D6\u5EF6\u3001\u6B3A\u9A97\u8BC4\u5206",
        (p, c) => edit4(p, (d) => put(d.deals, c.item, byId))
      )
    },
    removals: {
      deal: (p, id2) => {
        edit4(p, (d) => removeById(d.deals, id2));
        if (Object.hasOwn(p.domains, alliance(id2))) removeDomain(p, alliance(id2));
      },
      stock: (p, id2) => {
        edit4(p, (d) => removeById(d.stocks, id2));
        if (Object.hasOwn(p.domains, owns(id2))) removeDomain(p, owns(id2));
      }
    },
    simulation: { version: "1", compile: (_, p) => compile3(p) },
    checks: {
      deal: condition(
        external_exports.object({
          kind: external_exports.literal("deal"),
          id,
          state: external_exports.enum([
            "failed",
            "expired",
            "broken",
            "allied",
            "rejected",
            "counter",
            "offered",
            "waiting"
          ])
        }).strict(),
        "deal(id,state) waiting/offered/counter/allied/rejected/failed/expired/broken",
        (v, c) => {
          const d = dealsAt(v).find((d2) => d2.deal.id === c.id);
          return { ok: d?.state === c.state, actual: d?.state, source: d?.source };
        }
      )
    },
    graph(v, at, { add, edge }) {
      const stocks = read2(v.project).stocks;
      if (stocks.length) {
        const facts2 = snapshot({ ...v, world: v.project.world, branch: v.project.branch }, at);
        for (const s of stocks) {
          const fact = facts2.get(owns(s.id));
          if (!fact) continue;
          const holder2 = String(fact.value);
          const ref = add("holding", s.id, s.id, fact, holder2);
          edge(holder2.startsWith("faction:") ? holder2 : add("character", holder2), ref, "owns");
          edge("event:" + fact.source, ref, "transfer");
        }
      }
      for (const item of dealsAt(v, at)) {
        const d = item.deal;
        const ref = add("deal", d.id, d.id, item, dealLabel[item.state], d.at, item.state);
        for (const side of [d.from, d.to]) {
          edge(add("character", side.actor), ref, "negotiates");
          edge(ref, "holding:" + side.give, "terms");
        }
        if (d.extra) edge(ref, "holding:" + d.extra, "premium");
        for (const e of item.events) edge(ref, "event:" + e, "round", e);
      }
    },
    panels: [
      {
        id: "deals",
        title: "\u534F\u5546",
        order: 54,
        rows: (v) => dealsAt(v).map(({ deal: d, state, source }) => ({
          title: d.id + " \xB7 " + dealLabel[state],
          detail: d.from.actor + "\uFF08" + d.from.give + "\uFF09 \u2194 " + d.to.actor + "\uFF08" + d.to.give + "\uFF09 \xB7 \u622A\u6B62 T" + d.until,
          event: source
        }))
      }
    ]
  };

  // src/plugins/storylines.ts
  var labels2 = {
    locked: "\u7B49\u5F85\u524D\u4E00\u9636\u6BB5",
    ready: "\u5F85\u786E\u8BA4",
    dormant: "\u7B49\u5F85\u6D88\u606F",
    planned: "\u51C6\u5907\u884C\u52A8",
    satisfied: "\u5DF2\u8FBE\u6210",
    paused: "\u5DF2\u6682\u505C",
    withdrawn: "\u5DF2\u64A4\u9500",
    expired: "\u5DF2\u8FC7\u671F",
    waiting: "\u7B49\u5F85\u6761\u4EF6",
    limited: "\u641C\u7D22\u8FBE\u5230\u4E0A\u9650",
    suspended: "\u4FE1\u4EFB\u4E0D\u8DB3"
  };
  function stages(view2, at = view2.through) {
    const p = view2.project;
    const visible = view2.events.filter((e) => e.at <= at).map((e) => ({ ...e, messages: e.messages.filter((m) => e.at + (m.delay ?? 0) <= at) }));
    return p.goals.flatMap((g) => {
      if (!g.motive || g.at > at && at < view2.through) return [];
      const intent = plan(p, visible, g, at + 1);
      return [
        {
          ...g.motive,
          actor: g.actor,
          goal: g.id,
          at: g.at,
          until: g.until,
          priority: g.priority ?? 0,
          intent
        }
      ];
    }).sort((a, b) => a.id === b.id ? a.stage - b.stage : a.id < b.id ? -1 : 1);
  }
  function lines(view2) {
    const rows2 = stages(view2);
    const events = view2.events.filter((e) => e.fragment);
    const latest2 = new Map(events.map((e) => [e.fragment.track, e]));
    const tracks = /* @__PURE__ */ new Set([...rows2.map((r) => r.thread), ...events.map((e) => e.fragment.track)]);
    const byId2 = new Map(view2.events.map((e) => [e.id, e]));
    return [...tracks].map((thread) => {
      const steps = rows2.filter((r) => r.thread === thread);
      const recent = latest2.get(thread);
      const from = new Set(
        [...recent?.informedBy ?? [], ...recent?.causes ?? []].map((id2) => byId2.get(id2)?.fragment?.track).filter((t) => t && t !== thread)
      );
      const progress2 = steps.length ? " \xB7 \u9636\u6BB5 " + steps.filter((s) => s.intent.completed).length + "/" + steps.length : "";
      const detail = steps.map(
        (s) => [
          s.actor + " \xB7 " + s.id + " \xB7 \u7B2C " + s.stage + " \u9636\u6BB5 \xB7 " + s.goal,
          s.at > view2.through ? "T" + s.at + " \u5F00\u59CB \xB7 \u622A\u6B62 T" + s.until : labels2[s.intent.state] + " \xB7 \u622A\u6B62 T" + s.until,
          s.intent.steps.join(" \u2192 ")
        ].filter(Boolean).join("\u3000")
      );
      if (recent) detail.push("\u6700\u8FD1 T" + recent.at + " \xB7 " + recent.fragment.title);
      if (from.size) detail.push("\u5173\u8054\u6545\u4E8B\u7EBF \xB7 " + [...from].join("\u3001"));
      return { title: thread + progress2, detail: detail.join("\n"), event: recent?.id };
    });
  }
  var storylines = {
    id: "storylines",
    appliesTo: (v, at) => v.project.entities?.some((e) => e.kind === "thread") || v.project.goals.some((g) => g.motive) || v.events.some((e) => e.at <= at && e.fragment),
    commands: {
      "thread.detach": operation(
        external_exports.object({ op: external_exports.literal("thread.detach"), event: id, origin: id }).strict(),
        "thread.detach(event,origin) \u89E3\u9664\u8BEF\u6302\u7684\u4E3B\u573A\u666F\uFF0C\u4FDD\u7559\u573A\u5916\u4E8B\u4EF6\u3001\u65F6\u523B\u3001\u6545\u4E8B\u7EBF\u548C\u56E0\u679C\u4F9D\u8D56\u3002",
        (p, c) => {
          const fragment2 = p.actions.find((a) => a.id === c.event)?.fragment;
          if (fragment2?.origin !== c.origin) throw Error("\u573A\u666F\u5173\u8054\u4E0D\u5B58\u5728\u6216\u5DF2\u53D8\u5316 " + c.event);
          delete fragment2.origin;
        }
      ),
      "thread.attach": operation(
        external_exports.object({
          op: external_exports.literal("thread.attach"),
          event: id,
          origin: id,
          thread: id.optional(),
          sync: external_exports.boolean().optional()
        }).strict(),
        "thread.attach(event,origin,thread?,sync?) \u5173\u8054\u5DF2\u5B58\u5728\u7684\u573A\u5916\u4E8B\u4EF6\u4E0E\u6B63\u6587\u573A\u666F\uFF0C\u4FDD\u7559\u539F\u6548\u679C\u3002\u4EC5\u5728\u786E\u5C5E\u540C\u65F6\u53D1\u751F\u65F6\u7528 sync:true \u6539\u81F3\u573A\u666F\u65F6\u523B\uFF0C\u53E6\u5EFA\u666E\u901A\u4FEE\u8BA2\u7A3F\u3002",
        (p, op) => {
          const event = p.actions.find((a) => a.id === op.event);
          const origin = p.actions.find((a) => a.id === op.origin);
          if (!event?.fragment || !origin || event === origin || p.passages.some((t) => t.event === event.id) || event.fragment.track === "\u6B63\u6587" || op.thread === "\u6B63\u6587")
            throw Error("\u8BF7\u6307\u5B9A\u72EC\u7ACB\u7684\u573A\u5916\u884C\u52A8\u548C\u6B63\u6587\u573A\u666F");
          if (op.sync) event.at = origin.at;
          event.fragment = {
            ...event.fragment,
            track: op.thread ?? event.fragment.track,
            origin: origin.id,
            offstage: true
          };
        }
      ),
      "thread.step": operation(
        external_exports.object({
          op: external_exports.literal("thread.step"),
          id,
          thread: id,
          origin: id.optional(),
          at: schema.shape.horizon.optional(),
          actor: id.optional(),
          title: id,
          detail: external_exports.string().trim().min(1),
          relation: external_exports.tuple([id, id, id]).optional(),
          messages: schema.shape.actions.element.shape.messages,
          sets: schema.shape.actions.element.shape.sets,
          after: schema.shape.actions.element.shape.after
        }).strict(),
        "thread.step(id,thread,origin?,at?,actor?,title,detail,relation?,messages?,sets?,after?) \u573A\u5916\u4E8B\u4EF6\u3002thread \u7528\u5177\u4F53\u6545\u4E8B\u7EBF ID\u3002origin \u4E3A\u4E3B\u573A\u666F\u4E8B\u4EF6 ID\uFF0C\u9ED8\u8BA4\u540C\u523B\uFF0C\u4EC5\u8868\u793A\u53D9\u4E8B\u5173\u8054\u3002\u72EC\u7ACB\u4E8B\u4EF6\u7ED9 at\u3002\u5B9E\u9645\u56E0\u679C\u7528 after \u6307\u5B9A\u66F4\u65E9\u7684\u4E8B\u4EF6\u3002\u4E0D\u4F1A\u81EA\u52A8\u63A8\u8FDB\u65F6\u95F4\u6216\u5199\u6B63\u6587\u3002",
        (p, op) => {
          const origin = p.actions.find((a) => a.id === op.origin);
          const at = op.at ?? origin?.at;
          if (at === void 0) throw Error("\u8BF7\u6307\u5B9A\u6697\u7EBF\u65F6\u523B at \u6216\u5148\u5EFA\u7ACB\u5BF9\u5E94\u7684\u4E3B\u573A\u666F origin");
          if (p.actions.some((a) => a.id === op.id && !a.fragment?.offstage))
            throw Error("\u6697\u7EBF\u4E8B\u4EF6\u8BF7\u7528\u72EC\u7ACB id\uFF0C\u4E0D\u80FD\u8986\u76D6\u5DF2\u6709\u573A\u666F");
          if (op.thread === "\u6B63\u6587") throw Error("\u8BF7\u7528\u5177\u4F53\u7684\u6697\u7EBF\u540D\u79F0");
          put(
            p.actions,
            {
              id: op.id,
              at,
              actor: op.actor,
              sets: op.sets,
              messages: op.messages,
              after: op.after,
              fragment: {
                title: op.title,
                track: op.thread,
                detail: op.detail,
                relation: op.relation,
                origin: op.origin,
                offstage: true
              }
            },
            byId
          );
        }
      )
    },
    nodes: ["motive"],
    graph(v, at, { add, edge }) {
      const rows2 = stages(v, at);
      for (const id2 of new Set(rows2.map((r) => r.id))) {
        const steps = rows2.filter((r) => r.id === id2);
        const active2 = steps.find((s) => !s.intent.completed);
        const ref = add(
          "motive",
          id2,
          id2,
          steps,
          steps.map((s) => s.goal).join(" \u2192 "),
          void 0,
          active2?.intent.state ?? "satisfied"
        );
        edge(add("character", steps[0].actor), ref, "motivated");
        for (const [i, s] of steps.entries()) {
          const goal2 = "goal:" + s.goal;
          edge(ref, goal2, "stage");
          edge(ref, add("thread", s.thread), "storyline");
          if (i) edge("goal:" + steps[i - 1].goal, goal2, "precedes");
          if (s.intent.completed) edge("event:" + s.intent.completed, ref, "milestone", s.intent.completed);
        }
      }
    },
    checks: {
      milestone: condition(
        external_exports.object({ kind: external_exports.literal("milestone"), id, stage: external_exports.number().int().positive() }).strict(),
        "milestone(id,stage) \u957F\u671F\u52A8\u673A\u9636\u6BB5\u5DF2\u8FBE\u6210",
        (view2, c) => {
          const entry = stages(view2).find((s) => s.id === c.id && s.stage === c.stage);
          return {
            ok: !!entry?.intent.completed,
            actual: entry?.intent.state ?? "missing",
            source: entry?.intent.completed
          };
        }
      )
    },
    context: ({ view: view2 }) => {
      const goals = view2.project.goals.filter((g) => g.motive);
      const open2 = threads(view2);
      const reminder = open2.length ? [
        {
          priority: 94,
          text: "\u5DF2\u6709 " + open2.length + " \u6761\u6545\u4E8B\u7EBF\u3002\u6309\u52A8\u673A\u63A8\u8FDB\u573A\u5916\u4E8B\u4EF6\uFF0C\u7528 thread.step \u540C\u523B\u5173\u8054\u3002\u4EC5 evolution.check \u4E3A\u771F\u4E14\u65E0\u5408\u7406\u8FDB\u5C55\u65F6\u586B pause\u3002"
        }
      ] : [];
      if (!goals.length) return reminder;
      const done = new Set(
        view2.events.filter((e) => e.status === "success" && e.decision?.milestone).map((e) => e.goal)
      );
      return [
        {
          priority: 70,
          text: "\u52A8\u673A\u9636\u6BB5\u5B8C\u6210 " + done.size + "/" + goals.length + "\uFF0C\u4E24\u523B\u5185\u5230\u671F\u4E14\u672A\u5B8C\u6210 " + goals.filter((g) => !done.has(g.id) && g.until >= view2.through && g.until <= view2.through + 2).length + "\u3002\u53EF\u7528 world_query \u67E5\u8BE2 motive\u3002"
        },
        ...reminder
      ];
    },
    panels: [{ id: "storylines", placement: "timeline", title: "\u6545\u4E8B\u7EBF", order: 45, rows: lines }]
  };

  // src/plugins/geography.ts
  var name3 = id.max(80);
  var place = name3.refine((v) => v !== "\u5728\u9014", "\u5728\u9014\u662F\u4FDD\u7559\u72B6\u6001");
  var tick5 = external_exports.number().int().nonnegative().max(1e6);
  var journey = external_exports.object({
    id: name3,
    actor: name3,
    from: place,
    to: place,
    depart: tick5.positive(),
    duration: tick5.positive(),
    uses: external_exports.array(id).optional(),
    consume,
    priority: external_exports.number().int().optional()
  }).strict();
  var routes = external_exports.array(journey.extend({ reserve: external_exports.literal(true).optional() })).max(1e3);
  var version2 = "1";
  var key = (actor) => "\u4F4D\u7F6E/" + actor;
  var leave = (j) => "geography:" + j.id + ":depart";
  var arrive = (j) => "geography:" + j.id + ":arrive";
  function plans(p) {
    const pin = p.extensions?.geography;
    if (pin && pin.version !== version2) throw Error("\u884C\u7A0B\u63D2\u4EF6\u7248\u672C\u4E0D\u7B26");
    return pin ? routes.parse(pin.data) : [];
  }
  function allow(p, actor, ...values) {
    const k = key(actor);
    p.domains[k] = [.../* @__PURE__ */ new Set([...p.domains[k] ?? [], ...values])];
  }
  function progress(v, at = v.through) {
    const events = new Map(v.events.filter((e) => e.at <= at).map((e) => [e.id, e]));
    return plans(v.project).map((j) => {
      const start2 = events.get(leave(j)), end = events.get(arrive(j));
      const latest2 = end ?? start2;
      const state = latest2 && latest2.status !== "success" ? "\u53D7\u963B" : end ? "\u5DF2\u62B5\u8FBE" : start2 ? "\u5728\u9014" : "\u5F85\u51FA\u53D1";
      return { j, state, event: latest2?.id };
    });
  }
  var geography = {
    id: "geography",
    appliesTo: (v, at) => !!v.project.extensions?.geography,
    nodes: ["journey"],
    entityLinks(p, link) {
      for (const j of plans(p)) {
        const source = "journey:" + j.id;
        link("character", j.actor, source, "actor");
        link("location", j.from, source, "from");
        link("location", j.to, source, "to");
        link("thread", "\u884C\u7A0B", source, "track");
        for (const item of j.uses ?? []) link("object", item, source, "uses");
      }
    },
    removals: {
      position: (p, actor) => {
        const id2 = "geography:origin:" + actor;
        const origin = p.actions.find((a) => a.id === id2);
        if (!origin || origin.actor !== actor || origin.at !== 0 || !origin.sets?.[key(actor)])
          throw Error("\u627E\u4E0D\u5230\u8BE5\u4EBA\u7269\u7684\u521D\u59CB\u4F4D\u7F6E " + actor);
        if (plans(p).some((j) => j.actor === actor)) throw Error("\u8BF7\u5148\u4FEE\u6B63\u8BE5\u4EBA\u7269\u7684\u884C\u7A0B " + actor);
        removeById(p.actions, id2);
        removeDomain(p, key(actor));
      },
      journey: (p, id2) => {
        const list3 = plans(p);
        removeById(list3, id2);
        p.extensions.geography.data = list3;
      }
    },
    commands: {
      "position.put": operation(
        external_exports.object({ op: external_exports.literal("position.put"), actor: name3, location: place }).strict(),
        'position.put(actor,location) \u8BBE\u7F6E T0 \u521D\u59CB\u4F4D\u7F6E\u3002\u79FB\u9664\u7528 {op:"remove",type:"position",id:"\u4EBA\u7269ID"}\uFF0C\u5148\u5904\u7406\u8BE5\u4EBA\u7269\u884C\u7A0B\u3002',
        (p, c) => {
          allow(p, c.actor, c.location);
          const sets = { [key(c.actor)]: c.location };
          put(
            p.actions,
            {
              id: "geography:origin:" + c.actor,
              at: 0,
              actor: c.actor,
              sets,
              messages: [{ to: c.actor, via: "\u4EB2\u5386", believes: sets }]
            },
            byId
          );
        }
      ),
      "journey.put": operation(
        external_exports.object({ op: external_exports.literal("journey.put"), item: journey }).strict(),
        "journey.put(item:{id,actor,from,to,depart,duration,uses?,consume?,priority?}) \u9700\u8981\u5148\u8BBE\u521D\u59CB\u4F4D\u7F6E\uFF0C\u51FA\u53D1\u548C\u8017\u65F6\u5747\u4E3A\u6B63\u6574\u6570",
        (p, c) => {
          const data = plans(p);
          put(data, { ...c.item, reserve: true }, byId);
          allow(p, c.item.actor, c.item.from, c.item.to, "\u5728\u9014");
          p.extensions ??= {};
          p.extensions.geography = { version: version2, data };
        }
      )
    },
    simulation: {
      version: version2,
      compile(data) {
        const ids = /* @__PURE__ */ new Set(), occupied = /* @__PURE__ */ new Map();
        return routes.parse(data).sort((a, b) => a.depart - b.depart).flatMap((j) => {
          const end = j.depart + j.duration;
          if (ids.has(j.id) || j.from === j.to || end > 1e6) throw Error("\u884C\u7A0B\u65E0\u6548 " + j.id);
          if ((occupied.get(j.actor) ?? 0) >= j.depart) throw Error("\u884C\u7A0B\u65F6\u95F4\u91CD\u53E0 " + j.actor);
          ids.add(j.id);
          occupied.set(j.actor, end);
          const k = key(j.actor);
          function leg(at, id2, from, to, title2, after) {
            const sets = { [k]: to }, fragment2 = { track: "\u884C\u7A0B", title: title2, detail: j.actor + " \xB7 " + j.from + " \u2192 " + j.to };
            return {
              at,
              until: at,
              id: id2,
              actor: j.actor,
              after,
              needs: { [k]: from },
              sets,
              fragment: fragment2,
              messages: [{ to: j.actor, via: "\u4EB2\u5386", believes: sets, fragment: fragment2 }]
            };
          }
          return [
            {
              ...leg(j.depart, leave(j), j.from, "\u5728\u9014", j.actor + "\u79BB\u5F00" + j.from),
              ...j.reserve || j.uses || j.consume ? { hold: { until: end, release: arrive(j) } } : {},
              uses: j.uses,
              consume: j.consume,
              priority: j.priority
            },
            leg(end, arrive(j), "\u5728\u9014", j.to, j.actor + "\u62B5\u8FBE" + j.to, [leave(j)])
          ];
        });
      }
    },
    checks: {
      arrived: condition(
        external_exports.object({ kind: external_exports.literal("arrived"), id: name3 }).strict(),
        "arrived(id) \u6838\u9A8C\u884C\u7A0B\u662F\u5426\u6210\u529F\u62B5\u8FBE",
        (v, c) => {
          const result = progress(v).find(({ j }) => j.id === c.id);
          return { ok: result?.state === "\u5DF2\u62B5\u8FBE", actual: result?.state ?? "\u672A\u5B89\u6392", source: result?.event };
        }
      )
    },
    graph(v, at, { add, edge }) {
      for (const { j, state, event } of progress(v, at)) {
        if (!event && at < v.through) continue;
        const ref = add("journey", j.id, j.from + " \u2192 " + j.to, j, j.actor, j.depart, state);
        edge(add("character", j.actor), ref, "travels");
        edge(ref, add("location", j.from), "origin");
        edge(ref, add("location", j.to), "destination");
        for (const id2 of [leave(j), arrive(j)]) edge(ref, "event:" + id2, "outcome");
      }
    },
    context({ view: view2 }) {
      const list3 = progress(view2);
      if (!list3.length) return [];
      return [
        {
          priority: 65,
          text: "\u884C\u7A0B\u5728\u9014 " + list3.filter((r) => r.state === "\u5728\u9014").length + "\uFF0C\u53D7\u963B " + list3.filter((r) => r.state === "\u53D7\u963B").length + "\u3002"
        }
      ];
    },
    panels: [
      {
        id: "journeys",
        order: 55,
        title: "\u884C\u7A0B",
        rows: (v) => progress(v).map(({ j, state, event }) => ({
          title: j.actor + " \xB7 " + state,
          detail: "T" + j.depart + " " + j.from + " \u2192 T" + (j.depart + j.duration) + " " + j.to,
          event
        }))
      }
    ]
  };

  // src/plugins/workbench.ts
  var workbench = {
    id: "workbench",
    panels: [
      { id: "activity", title: "\u52A8\u6001", order: 10 },
      { id: "atlas", title: "\u56FE\u8C31", order: 30 },
      { id: "review", title: "\u5BA1\u9605", order: 80 },
      { id: "history", title: "\u8BB0\u5F55", order: 90 },
      {
        id: "context",
        placement: "diagnostics",
        title: "\u4E0A\u4E0B\u6587",
        order: 100,
        rows: (_, context) => [
          { title: "\u672C\u8F6E\u4E16\u754C\u6458\u8981 \xB7 " + context.used + " / " + context.budget + " \u5B57\u7B26", detail: context.text },
          ...context.failed.map((source) => ({ title: source + " \xB7 \u6458\u8981\u751F\u6210\u5931\u8D25", detail: "\u5DF2\u8DF3\u8FC7\u8BE5\u6765\u6E90\u3002" })),
          ...context.trace.map((t) => ({
            title: t.source + " \xB7 " + { included: "\u5DF2\u7EB3\u5165", duplicate: "\u91CD\u590D", budget: "\u8D85\u51FA\u9884\u7B97" }[t.result],
            detail: "\u4F18\u5148\u7EA7 " + t.priority + " \xB7 " + t.size + " \u5B57\u7B26"
          }))
        ]
      }
    ]
  };

  // src/plugins/tasks.ts
  var tasks = {
    id: "tasks",
    panels: [{ id: "tasks", title: "\u4EFB\u52A1", order: 70 }],
    context({ base: base2, tasks: tasks2 }) {
      const current2 = tasks2.find((t) => t.base === base2 && (t.status === "pending" || t.status === "rejected"));
      if (!current2) return [];
      const text = current2.status === "pending" ? "\u672C\u7248\u6709\u63D0\u6848\u5F85\u5BA1\uFF0C\u52FF\u91CD\u590D\u9001\u5BA1\u3002" : "\u672C\u7248\u6709\u9000\u56DE\u7A3F\u3002\u4FEE\u8BA2\u65F6\u770B world_read() \u7684 drafts \u548C feedback\u3002";
      return [{ priority: 95, text }];
    }
  };

  // src/plugins/simulation.ts
  var fields = schema.shape;
  var time2 = external_exports.number().int().nonnegative().max(1e6);
  var value2 = external_exports.union([external_exports.string(), external_exports.boolean(), external_exports.number().finite()]);
  var simulation = {
    id: "simulation",
    nodes: ["event", "fact", "domain", "action", "occupation"],
    panels: [{ id: "timeline", title: "\u4E16\u754C\u7EBF", order: 40 }],
    context: ({ view: view2 }) => {
      const text = [
        view2.waiting.length ? "\u5F85\u51B3\u884C\u52A8 " + view2.waiting.length + "\u3002" : "",
        occupations(view2.events, view2.through).length ? "\u53EF\u7528 world_query \u67E5\u8BE2 occupation \u67E5\u770B\u5F53\u524D\u4EBA\u7269\u548C\u8D44\u6E90\u5360\u7528\u3002" : ""
      ].join("");
      return text ? [{ priority: 80, text }] : [];
    },
    graph(view2, at, { add, edge }) {
      const p = view2.project;
      const facts2 = snapshot({ ...view2, world: p.world, branch: p.branch }, at);
      for (const [key2, v] of facts2) add("fact", key2, key2, v, String(v.value));
      const events = view2.events.filter((e) => e.at <= at);
      for (const e of occupations(events, at)) {
        const hold = e.occupation;
        const ref = add(
          "occupation",
          e.id,
          e.actor + " \xB7 " + (e.fragment?.title ?? e.id),
          { actor: e.actor, start: e.at, ...hold, spent: e.spent },
          "T" + e.at + " \u2013 T" + hold.until + " \xB7 " + hold.resources.join("\u3001"),
          e.at,
          "busy"
        );
        edge(add("character", e.actor), ref, "occupied");
        edge(ref, "event:" + e.id, "start", e.id);
      }
      for (const e of events) {
        const ref = add(
          "event",
          e.id,
          e.fragment?.title ?? e.decision?.rule ?? e.id,
          { ...e, messages: e.messages.filter((m) => e.at + (m.delay ?? 0) <= at) },
          e.fragment?.detail,
          e.at,
          e.status
        );
        for (const issue of e.issues)
          if (issue.kind === "busy" && issue.source) edge("event:" + issue.source, ref, "blocks", issue.source);
        for (const from of e.causes) edge("event:" + from, ref, "cause", ref);
        if (e.fragment?.origin) edge("event:" + e.fragment.origin, ref, "parallel", ref);
        for (const from of e.informedBy) edge("event:" + from, ref, "observation", ref);
        for (const k of Object.keys(e.sets)) edge(ref, "fact:" + k, "writes", ref);
      }
      if (at === view2.through) {
        for (const action2 of p.actions) {
          const node = add("action", action2.id, action2.fragment?.title ?? action2.id, action2, "", action2.at);
          edge(node, "event:" + action2.id, "outcome");
        }
        for (const [name4, values] of Object.entries(p.domains)) add("domain", name4, name4, values);
      }
    },
    removals: {
      event: (p, id2) => removeById(p.actions, id2),
      domain: removeDomain
    },
    commands: {
      advance: operation(external_exports.object({ op: external_exports.literal("advance"), to: time2 }).strict(), "advance(to) \u771F\u6B63\u63A8\u8FDB\u8349\u7A3F\u4E16\u754C\u65F6\u523B\uFF0C\u665A\u4E8E\u6B64\u65F6\u523B\u7684 event.put \u53EA\u662F\u672A\u6765\u5B89\u6392", (p, op) => {
        if (op.to < p.horizon) throw Error("\u4E0D\u80FD\u5012\u9000\u6B63\u53F2\u65F6\u523B");
        p.horizon = op.to;
      }),
      "domain.set": operation(
        external_exports.object({ op: external_exports.literal("domain.set"), key: id, values: external_exports.array(value2).nonempty() }).strict(),
        'domain.set(key,values) values \u5FC5\u987B\u4E3A\u53EF\u679A\u4E3E\u503C\u7684\u975E\u7A7A\u6570\u7EC4\uFF0C\u5982 [true,false] \u6216 ["\u5F00","\u5173"]\u3002\u53EA\u5B9A\u4E49\u53D6\u503C\u8303\u56F4\uFF0C\u521D\u59CB\u72B6\u6001\u7531 event.put \u7684 sets \u8BBE\u5B9A\u3002',
        (p, op) => {
          if (op.key === "__proto__") throw Error("\u5C5E\u6027\u540D\u65E0\u6548");
          p.domains[op.key] = op.values;
        }
      ),
      "event.patch": operation(
        external_exports.object({
          op: external_exports.literal("event.patch"),
          event: id,
          actor: id.nullable().optional(),
          relation: external_exports.tuple([id, id, id]).nullable().optional(),
          track: id.optional()
        }).strict().refine(
          (o) => o.actor !== void 0 || o.relation !== void 0 || o.track !== void 0,
          "\u8BF7\u6307\u5B9A actor\u3001relation \u6216 track"
        ),
        "event.patch(event,actor?,relation?,track?) \u4FEE\u6B63\u5DF2\u5B89\u6392\u4E8B\u4EF6\u3002actor:null \u6E05\u9664\u884C\u52A8\u8005\uFF0Crelation:null \u6E05\u9664\u573A\u666F\u5185\u7B80\u5199\u5173\u7CFB\uFF0Ctrack \u6539\u6302\u6545\u4E8B\u7EBF\u3002\u4FDD\u7559\u6B63\u6587\u3001\u6458\u8981\u548C\u5176\u4ED6\u6548\u679C\u3002",
        (p, op) => {
          const a = p.actions.find((a2) => a2.id === op.event);
          if (!a) throw Error("\u627E\u4E0D\u5230\u9884\u8BBE\u4E8B\u4EF6 " + op.event);
          if (op.actor === null && (a.duration || a.response || a.expects || a.consume))
            throw Error("\u8BE5\u884C\u52A8\u9700\u8981\u884C\u52A8\u8005\uFF0C\u8BF7\u6307\u5B9A\u66FF\u4EE3\u4EBA\u7269\u6216\u7528 event.put \u6838\u5BF9\u6574\u6761\u5B9A\u4E49 " + op.event);
          if (op.actor === null) delete a.actor;
          else if (op.actor !== void 0) a.actor = op.actor;
          if (op.relation !== void 0 || op.track !== void 0) {
            if (!a.fragment) throw Error("\u4E8B\u4EF6\u6CA1\u6709\u7247\u6BB5\uFF0C\u8BF7\u5148\u7528 event.put \u5B9A\u4E49 fragment");
            if (op.relation === null) delete a.fragment.relation;
            else if (op.relation) a.fragment.relation = op.relation;
            if (op.track) a.fragment.track = op.track;
          }
        }
      ),
      "event.put": operation(
        external_exports.object({ op: external_exports.literal("event.put"), item: fields.actions.element }).strict(),
        "event.put(item:{id,at,actor?,sets?,needs?,after?,messages?,fragment?,duration?,produce?,interruptWhen?,uses?,consume?,response?:{source,via,delivered,index?,reason}}) needs \u548C sets \u662F\u5C5E\u6027\u5BF9\u8C61\u3002\u4EC5\u56DE\u5E94\u5DF2\u6536\u5230\u7684\u6D88\u606F\u65F6\u7528 response\uFF0C\u666E\u901A\u884C\u52A8\u8BF7\u7701\u7565\u3002consume \u6309\u6570\u5B57\u5C5E\u6027\u540D\u6263\u6B63\u6574\u6570\uFF0Cuses \u72EC\u5360\u81F3\u5B8C\u5DE5",
        (p, op) => {
          put(p.actions, op.item, byId);
        }
      )
    },
    checks: {
      occupied: condition(
        external_exports.object({
          kind: external_exports.literal("occupied"),
          at: time2,
          actor: id,
          busy: external_exports.boolean(),
          resource: id.optional()
        }).strict(),
        "occupied(actor,at,busy,resource?) \u6838\u9A8C\u8BE5\u65F6\u523B\u4EBA\u7269\u6216\u5176\u4F7F\u7528\u7684\u8D44\u6E90\u662F\u5426\u88AB\u5360\u7528",
        (view2, c) => {
          if (c.at > view2.through) return { ok: false, reason: "\u5C1A\u672A\u63A8\u6F14\u5230\u76EE\u6807\u65F6\u523B" };
          const entry = occupations(view2.events, c.at).find(
            (e) => e.actor === c.actor && (!c.resource || e.occupation.resources.includes(c.resource))
          );
          return { ok: !!entry === c.busy, actual: !!entry, source: entry?.id };
        }
      ),
      fact: condition(
        external_exports.object({ kind: external_exports.literal("fact"), at: time2, key: id, equals: value2 }).strict(),
        "fact(key,equals,at)",
        (view2, c) => {
          const p = view2.project, log = { ...view2, world: p.world, branch: p.branch };
          if (c.at > view2.through) return { ok: false, reason: "\u5C1A\u672A\u63A8\u6F14\u5230\u76EE\u6807\u65F6\u523B" };
          const v = snapshot(log, c.at).get(c.key);
          return { ok: v?.value === c.equals, actual: v?.value ?? null, source: v?.source };
        }
      ),
      event: condition(
        external_exports.object({
          kind: external_exports.literal("event"),
          id,
          status: external_exports.enum(["success", "failed", "expired"]).default("success")
        }).strict(),
        "event(id,status=success)",
        (view2, c) => {
          const p = view2.project;
          const e = view2.events.find((e2) => e2.id === c.id);
          return {
            check: c,
            ok: e?.status === c.status,
            actual: e?.status ?? "absent",
            issues: e?.issues ?? view2.waiting.find((w) => w.id === c.id)?.issues
          };
        }
      )
    }
  };

  // src/project/relationBatch.ts
  var relationBatch = relation.extend({
    op: external_exports.literal("relation.batch"),
    id: id.max(180),
    to: external_exports.array(relation.shape.to).min(1).max(40),
    replaces: id.optional()
  }).superRefine((b, ctx) => {
    if (new Set(b.to).size !== b.to.length)
      ctx.addIssue({ code: "custom", path: ["to"], message: "\u6279\u91CF\u5173\u7CFB\u7684\u76EE\u6807\u4E0D\u53EF\u91CD\u590D" });
    if (b.ended && b.replaces) ctx.addIssue({ code: "custom", message: "\u8BF7\u5206\u522B\u64CD\u4F5C\u89E3\u9664\u548C\u6539\u5199" });
    if ((b.ended || b.replaces) && !b.event)
      ctx.addIssue({ code: "custom", path: ["event"], message: "\u6539\u5199\u6216\u89E3\u9664\u4E00\u7EC4\u8054\u7CFB\u987B\u6307\u5B9A\u751F\u6548\u4E8B\u4EF6" });
  });
  function rows(batch) {
    const { op: _, id: id2, to, replaces: __, ...fields5 } = batch;
    return to.map((target, i) => ({ ...fields5, id: id2 + "#" + (i + 1), to: target }));
  }
  function applyRelations(p, batch) {
    const list3 = p.relations ??= [];
    const known = new Set(list3.map((r) => r.id));
    const items = rows(batch);
    for (const row2 of items) if (known.has(row2.id)) throw Error("\u5173\u7CFB\u7F16\u53F7\u5DF2\u7528 " + row2.id + "\uFF0C\u8BF7\u66F4\u6362\u6279\u6B21 id");
    list3.push(...items);
  }

  // src/plugins/characters.ts
  var fields2 = schema.shape;
  var time3 = external_exports.number().int().nonnegative().max(1e6);
  var characters = {
    id: "characters",
    nodes: [
      "character",
      "location",
      "object",
      "faction",
      "thread",
      "lore",
      "goal",
      "memory",
      "rule",
      "relation"
    ],
    panels: [{ id: "people", title: "\u4EBA\u7269", order: 50 }],
    context: ({ view: view2 }) => [
      ...(view2.project.entities?.length ?? 0) > 1 ? [
        {
          priority: 92,
          text: "\u573A\u666F\u6216\u6539\u6863\u4F9D\u8D56\u73B0\u72B6\u65F6\u7528 world_read({related:[\u5B8C\u6574\u5F15\u7528]}) \u4E00\u6B21\u67E5\u591A\u65B9\u548C\u7269\u54C1\u9650\u5236\uFF0C\u4FEE\u8BA2\u52A0 draft\u3002\u660E\u786E\u8054\u7CFB\u7528 relation.put\uFF0C\u591A\u6761\u540C\u7C7B\u8054\u7CFB\u7528 relation.batch\u3002\u63D0\u53CA\u53EA\u4F9B\u6838\u5BF9\u3002\u4EBA\u7269\u6240\u77E5\u53E6\u67E5 actor\u3002"
        }
      ] : [],
      ...view2.project.goals.length ? [{ priority: 45, text: `\u4EBA\u7269\u76EE\u6807 ${view2.project.goals.length}\u3002` }] : []
    ],
    graph(view2, at, { add, edge }) {
      const p = view2.project;
      for (const e of p.entities ?? []) add(e.kind, e.id, e.name, e, e.summary);
      const character = (name4) => add("character", name4);
      const events = view2.events.filter((e) => e.at <= at);
      const occurred = new Map(events.filter((e) => e.status === "success").map((e) => [e.id, e.at]));
      for (const r of p.relations ?? []) {
        if (r.event && !occurred.has(r.event)) {
          if (at === view2.through)
            add("relation", r.id, r.label, r, r.from + " \u2192 " + r.to, void 0, "inactive");
          continue;
        }
        const ref = add(
          "relation",
          r.id,
          r.label,
          r,
          r.from + " \u2192 " + r.to,
          r.event ? occurred.get(r.event) : 0,
          r.ended ? "ended" : "recorded"
        );
        edge(r.from, ref, "from", ref);
        edge(ref, r.to, "to", ref);
        if (r.event) edge("event:" + r.event, ref, "changes", ref);
      }
      for (const e of events) {
        const ref = "event:" + e.id;
        if (e.actor) edge(character(e.actor), ref, "acted", ref);
        if (e.fragment) edge(ref, add("thread", e.fragment.track), "thread", ref);
        const rel = e.fragment?.relation;
        if (rel) {
          const [a, b, kind] = rel;
          edge(character(a), character(b), kind, ref);
          for (const name4 of [a, b]) edge(ref, character(name4), "participant", ref);
        }
        e.messages.forEach((m, i) => {
          const t = e.at + (m.delay ?? 0);
          if (t > at) return;
          edge(ref, character(m.to), "informs", ref);
          if (m.memory) {
            const mem = add("memory", e.id + ":" + i, m.via, m.memory, m.memory.note, t);
            edge(ref, mem, "delivered", ref);
            edge(character(m.to), mem, "remembers", ref);
            if (m.memory.trust) edge(mem, character(m.memory.trust.person), "trust", ref);
          }
        });
      }
      for (const g of p.goals) {
        if (g.at > at) continue;
        const intent = plan(
          p,
          events.map((e) => ({ ...e, messages: e.messages.filter((m) => e.at + (m.delay ?? 0) <= at) })),
          g,
          at + 1
        );
        const ref = add("goal", g.id, g.id, { ...g, intent }, intent.steps.join(" \u2192 "), g.at, intent.state);
        edge(character(g.actor), ref, "pursues");
      }
      for (const rule2 of p.rules) edge(character(rule2.actor), add("rule", rule2.id, rule2.id, rule2), "can");
      for (const e of events) if (e.goal) edge("goal:" + e.goal, "event:" + e.id, "attempt", "event:" + e.id);
    },
    removals: {
      entity: removeEntity,
      relation: (p, id2) => removeById(p.relations ?? [], id2),
      goal: (p, id2) => removeById(p.goals, id2),
      rule: (p, id2) => removeById(p.rules, id2)
    },
    commands: {
      "relation.batch": operation(
        relationBatch,
        "relation.batch(id,from,to:[\u5B8C\u6574\u5F15\u7528],label,membership?,event?,replaces?,ended?) \u4E00\u6B21\u7ED9\u540C\u4E00\u8D77\u70B9\u767B\u8BB0 1\u201340 \u6761\u540C\u540D\u8054\u7CFB\u3002\u7F16\u53F7\u4E3A\u6279\u6B21id#1\u3001#2 \u7B49\u3002\u6539\u5199\u987B\u7528\u65B0\u6279\u6B21\u3001\u6210\u529F\u4E8B\u4EF6\u548C replaces \u539F\u5173\u7CFB\u540D\uFF0C\u89E3\u9664\u7528\u65B0\u6279\u6B21\u3001\u6210\u529F\u4E8B\u4EF6\u3001\u539F label \u548C ended:true\u3002\u6574\u6279\u6838\u5BF9\uFF0C\u4EFB\u4F55\u51B2\u7A81\u90FD\u4E0D\u4FDD\u5B58\u3002",
        applyRelations
      ),
      "relation.put": operation(
        external_exports.object({ op: external_exports.literal("relation.put"), item: relation }).strict(),
        'relation.put(item:{id,from:"character:\u4EBA\u7269ID",to:"faction:\u52BF\u529BID",label:"\u6210\u5458",membership:true,event?,ended?}) \u4E24\u7AEF\u53EF\u4E3A\u4EFB\u610F\u5DF2\u5EFA\u6863\u5B9E\u4F53\u3002\u4EC5\u4EBA\u7269\u6216\u4E0B\u5C5E\u52BF\u529B\u660E\u786E\u96B6\u5C5E\u52BF\u529B\u624D\u6807 membership:true\uFF0C\u53EF\u5206\u522B\u767B\u8BB0\u591A\u4E2A\u5F52\u5C5E\u3002\u521D\u59CB\u5173\u7CFB\u7701\u7565 event\u3002\u53D8\u5316\u7528\u65B0 id \u7ED1\u5B9A\u6210\u529F\u4E8B\u4EF6\uFF0C\u540C\u65B9\u5411\u6700\u65B0\u72B6\u6001\u751F\u6548\uFF0C\u5267\u60C5\u4E2D\u89E3\u9664\u52A0 ended:true\u3002\u7EA0\u6B63\u8BEF\u5F55\u7528 {op:"remove",type:"relation",id:"\u8BB0\u5F55ID"}\uFF0C\u53EF\u80FD\u6062\u590D\u524D\u4E00\u6761\u5173\u7CFB\u3002',
        (p, op) => put(p.relations ??= [], op.item, byId)
      ),
      "entity.put": operation(
        external_exports.object({ op: external_exports.literal("entity.put"), item: entity }).strict(),
        profileGuide + 'profile \u6700\u591A 32 \u9879\uFF0C\u6269\u5C55\u503C\u53EF\u7528\u6587\u5B57\u3001\u6570\u5B57\u6216\u5E03\u5C14\u503C\u3002\u7528 lore \u8BB0\u4E16\u754C\u89C2\u3001\u7981\u5FCC\u3001\u81EA\u7136\u89C4\u5F8B\uFF0Cthread \u8BB0\u672A\u89E3\u7EBF\u7D22\u3002\u6309 kind \u548C id \u6574\u6761\u66FF\u6362\uFF0C\u5C40\u90E8\u6539\u52A8\u7528 entity.patch\u3002\u8BEF\u5EFA\u7528 {op:"remove",type:"entity",id:"character:\u4EBA\u7269ID"}\uFF0C\u540C\u5220\u76F4\u63A5\u5173\u7CFB\u3002\u52FF\u6539\u540D\u4F5C\u5E9F\u3002',
        (p, op) => {
          const { kind, id: id2 } = op.item;
          const old = p.entities?.find((e) => e.kind === kind && e.id === id2);
          const profile2 = profileFor(kind, op.item.profile ?? old?.profile);
          put(p.entities ??= [], { ...op.item, profile: profile2 }, (v) => v.kind + ":" + v.id);
        }
      ),
      "entity.patch": operation(
        external_exports.object({
          op: external_exports.literal("entity.patch"),
          ref: external_exports.string().max(210).regex(entityRef),
          name: id.optional(),
          aliases: external_exports.array(id).optional(),
          summary: external_exports.string().optional(),
          profile: profilePatch.optional()
        }).strict().refine((v) => Object.keys(v).length > 2, "\u8BF7\u6307\u5B9A\u8981\u4FEE\u8BA2\u7684\u5B57\u6BB5"),
        'entity.patch(ref,name?,aliases?,summary?,profile?) \u6309\u5B8C\u6574\u5F15\u7528\u5C40\u90E8\u6539\u6863\uFF0C\u5982 {op:"entity.patch",ref:"character:lin",profile:{\u8EAB\u4EFD:"\u8239\u957F",\u65E7\u79F0:null}}\u3002\u53EA\u6539\u6307\u5B9A\u9879\uFF0Cnull \u53EA\u53EF\u79FB\u9664\u6269\u5C55\u5B57\u6BB5\u3002\u59D3\u540D\u66F4\u6539\u4E0D\u6539\u5F15\u7528\u3002',
        (p, op) => {
          const old = p.entities?.find((e) => e.kind + ":" + e.id === op.ref);
          if (!old) throw Error("\u627E\u4E0D\u5230\u6863\u6848 " + op.ref + "\uFF0C\u6D3E\u751F\u8282\u70B9\u8BF7\u5148\u7528\u539F id \u5EFA\u6863");
          const { op: _, ref, profile: patch, ...fields5 } = op;
          const profile2 = profileFor(old.kind, old.profile);
          for (const [key2, value3] of Object.entries(patch ?? {})) {
            if (value3 === null) delete profile2[key2];
            else profile2[key2] = value3;
          }
          Object.assign(old, entity.parse({ ...old, ...fields5, profile: profile2 }));
        }
      ),
      "message.add": operation(
        external_exports.object({
          op: external_exports.literal("message.add"),
          event: id,
          message: fields2.actions.element.shape.messages.unwrap().element
        }).strict(),
        "message.add(event,message:{to,via,delay?,believes?,memory?:{note,attitude?:{person,aspects:{\u7EF4\u5EA6:\u6587\u5B57\u6216\u6570\u503C\u6216\u5E03\u5C14}},trust?}})",
        (p, op) => {
          const e = p.actions.find((a) => a.id === op.event);
          if (!e) throw Error("\u627E\u4E0D\u5230\u9884\u8BBE\u4E8B\u4EF6 " + op.event);
          (e.messages ??= []).push(op.message);
        }
      ),
      "message.remove": operation(
        external_exports.object({
          op: external_exports.literal("message.remove"),
          event: id,
          index: external_exports.number().int().nonnegative(),
          to: id,
          via: id,
          onFailure: external_exports.boolean().optional()
        }).strict(),
        "message.remove(event,index,to,via,onFailure?) \u5148\u8BFB action:\u4E8B\u4EF6ID\uFF0C\u6309\u4ECE 0 \u8D77\u7684\u5E8F\u53F7\u3001\u6536\u4EF6\u4EBA\u548C\u6E20\u9053\u6838\u5BF9\u3002\u591A\u6761\u4ECE\u540E\u5F80\u524D\u5220\uFF0C\u5931\u8D25\u6D88\u606F\u52A0 onFailure:true\u3002",
        (p, op) => {
          const e = p.actions.find((a) => a.id === op.event);
          const messages2 = op.onFailure ? e?.onFailure?.messages : e?.messages;
          const m = messages2?.[op.index];
          if (!messages2 || !m || m.to !== op.to || m.via !== op.via)
            throw Error("\u6D88\u606F\u4E0D\u5B58\u5728\u6216\u5E8F\u53F7\u3001\u6536\u4EF6\u4EBA\u3001\u6E20\u9053\u4E0D\u7B26\uFF0C\u8BF7\u91CD\u8BFB action:" + op.event);
          for (const a of p.actions) {
            const r = a.response;
            if (r?.source !== op.event || r.index === void 0 || r.index < op.index) continue;
            const target = messages2[r.index];
            if (!target || target.to !== a.actor || target.via !== r.via) continue;
            if (r.index === op.index || e?.messages?.length && e.onFailure?.messages?.length)
              throw Error("\u8BF7\u5148\u4FEE\u6B63\u53D7\u8BE5\u6D88\u606F\u5E8F\u53F7\u5F71\u54CD\u7684\u56DE\u5E94 action:" + a.id);
            r.index--;
          }
          messages2.splice(op.index, 1);
        }
      ),
      "goal.put": operation(
        external_exports.object({ op: external_exports.literal("goal.put"), item: fields2.goals.element }).strict(),
        "goal.put(item:{id,actor,at,until,target,priority?,trigger?,withdraw?,trust?,paused?,motive?:{id,stage,thread}}) \u540C\u4E00\u52A8\u673A\u4ECE\u9636\u6BB5 1 \u8FDE\u7EED\u7F16\u53F7",
        (p, op) => {
          put(p.goals, op.item, byId);
        }
      ),
      "rule.put": operation(
        external_exports.object({ op: external_exports.literal("rule.put"), item: fields2.rules.element }).strict(),
        "rule.put(item:{id,actor,needs,sets,duration?,produce?,interruptWhen?,consume?,uses?,cost?,...}) \u4EC5\u5B9A\u4E49\u4EBA\u7269\u4E3A\u8FBE\u6210\u76EE\u6807\u53EF\u9009\u7684\u884C\u52A8\u3002needs/sets \u4E3A\u5DF2\u5B9A\u4E49\u7684\u5C5E\u6027\u503C\uFF0C\u5982 {\u706F\u4EAE:true}\u3002duration \u4E3A\u8017\u65F6\uFF0CinterruptWhen \u9700\u642D\u914D duration \u4E14\u683C\u5F0F\u540C needs\u3002\u8BF4\u660E\u6587\u5B57\u7528 fragment:{title,track,detail}\u3002cost \u4EC5\u5F71\u54CD\u9009\u8DEF",
        (p, op) => {
          put(p.rules, op.item, byId);
        }
      )
    },
    checks: {
      absent: condition(
        external_exports.object({
          kind: external_exports.literal("absent"),
          ref: external_exports.string().max(210).refine((s) => entityRef.test(s) || /^relation:.+$/s.test(s))
        }).strict(),
        "absent(ref) \u9A8C\u6536\u5B8C\u6574\u5B9E\u4F53\u5F15\u7528\u5DF2\u65E0\u6863\u6848\u53CA\u7ED3\u6784\u5316\u6765\u6E90\uFF0C\u6216\u67D0\u6761 relation:\u8BB0\u5F55ID \u5DF2\u4E0D\u5B58\u5728\u3002\u53EF\u9632\u6B62\u4FEE\u8BA2\u65F6\u610F\u5916\u91CD\u5EFA\u3002",
        ({ project: p }, { ref }, registry) => {
          if (ref.startsWith("relation:")) return { ok: !p.relations?.some((r) => "relation:" + r.id === ref) };
          if (p.entities?.some((e) => e.kind + ":" + e.id === ref)) return { ok: false, reason: "\u5B9E\u4F53\u4ECD\u5B58\u5728" };
          if (!registry) return { ok: false, reason: "\u7F3A\u5C11\u9886\u57DF\u6CE8\u518C\u8868\uFF0C\u65E0\u6CD5\u6838\u5BF9\u6D3E\u751F\u6765\u6E90" };
          const blocked = entityBlockers(p, /* @__PURE__ */ new Set([ref]), registry)[0];
          return blocked ? { ok: false, source: blocked.source, field: blocked.field } : { ok: true };
        }
      ),
      undisclosed: condition(
        external_exports.object({ kind: external_exports.literal("undisclosed"), actor: id, key: id, through: time3 }).strict(),
        "undisclosed(actor,key,through) \u4EC5\u67E5\u7ED3\u6784\u5316\u6D88\u606F",
        (view2, c) => {
          const p = view2.project;
          if (c.through > view2.through || !Object.hasOwn(p.domains, c.key))
            return { ok: false, reason: "\u65F6\u95F4\u6216\u5C5E\u6027\u4E0D\u5728\u9A8C\u6536\u8303\u56F4" };
          if (![
            p.entities?.some((v) => v.kind === "character" && v.id === c.actor),
            p.goals.some((g) => g.actor === c.actor),
            view2.events.some(
              (e) => e.actor === c.actor || e.messages.some((m) => m.to === c.actor) || e.fragment?.relation?.slice(0, 2).includes(c.actor)
            )
          ].some(Boolean))
            return { ok: false, reason: "\u672A\u77E5\u4EBA\u7269" };
          const leak = received(view2.events, c.actor, c.through).find(
            (r) => Object.hasOwn(r.message.believes ?? {}, c.key)
          );
          return { ok: !leak, source: leak?.source, at: leak?.delivered };
        }
      )
    }
  };

  // src/project/chapters.ts
  var titleOf = (p) => p.chapter || "\u6B63\u6587";
  var size = (p) => Array.from(p.text.trim()).length;
  var continuationTitle = (pages) => pages.length ? titleOf(pages.at(-1)) : "\u7B2C\u4E00\u7AE0";
  function countScenes(view2, after) {
    const written = new Set(view2.project.passages.filter((p) => p.text.trim()).map((p) => p.event));
    return view2.events.filter(
      (e) => e.at > after && e.status === "success" && !e.fragment?.offstage && written.has(e.id)
    ).length;
  }
  function lastChapter(pages) {
    if (!pages.length) return;
    const title2 = continuationTitle(pages);
    let start2 = pages.length, characters2 = 0;
    while (start2 && titleOf(pages[start2 - 1]) === title2) characters2 += size(pages[--start2]);
    return { title: title2, characters: characters2, paragraphs: pages.length - start2 };
  }

  // src/plugins/narrative.ts
  var fields3 = schema.shape;
  var reference = external_exports.object({ passage: id, quote: external_exports.string().min(1), version: id.optional() }).strict();
  function resolveQuote(p, ref) {
    const page = p.passages.find((page2) => page2.id === ref.passage);
    if (!page || !ref.quote.trim() || !page.text.includes(ref.quote))
      throw Error("\u4F0F\u7B14\u539F\u53E5\u672A\u5339\u914D\uFF0C\u8BF7\u5148\u5199\u5165\u6BB5\u843D\u5E76\u9010\u5B57\u5F15\u7528 " + ref.passage);
    if (ref.version !== void 0 && page.version !== ref.version)
      throw Error("\u6BB5\u843D\u7248\u672C\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u6838\u5BF9\u539F\u53E5 " + ref.passage);
    return { ...ref, version: page.version };
  }
  var narrative = {
    id: "narrative",
    nodes: ["promise", "passage", "chapter"],
    panels: [
      { id: "manuscript", title: "\u624B\u7A3F", order: 20 },
      { id: "promises", title: "\u4F0F\u7B14", order: 60 }
    ],
    context: ({ view: view2 }) => {
      const chapter = lastChapter(view2.project.passages);
      const pacing = {
        priority: 91,
        text: "\u672B\u7AE0 " + (chapter?.characters ?? 0) + " \u5B57\u3002\u7EED\u5199\u9ED8\u8BA4\u7701\u7565 chapter \u63A5\u5199\uFF0C\u6309\u60C5\u8282\u5206\u7AE0\u3002\u672A\u6307\u5B9A\u65F6\u53EF\u53C2\u8003\u6BCF\u7AE0 2500\u20134000 \u5B57\u3002"
      };
      const next = view2.review.promises.map((r2, i2) => ({ r: r2, i: i2, q: view2.project.promises[i2] })).filter(({ r: r2 }) => r2.state !== "\u5DF2\u56DE\u6536").sort((a, b) => a.q.due - b.q.due)[0];
      if (!next) return chapter ? [pacing] : [];
      const { r, q, i } = next;
      return [
        pacing,
        {
          priority: 88,
          text: "\u4F0F\u7B14 " + (q.id ?? "@" + i) + " \xB7 " + r.state + "\uFF0C\u7B2C " + q.due + ' \u6BB5\u5230\u671F\u3002\u56DE\u6536\u53EF\u5728\u6B63\u6587\u540E\u52A0 {op:"promise.payoff",id,quote}\uFF0C\u9010\u5B57\u5F15\u7528\u672C\u6B21\u5199\u5165\u7684\u539F\u53E5\u3002'
        },
        ...view2.review.promises.some((q2) => q2.overdue) ? [{ priority: 90, text: `\u903E\u671F\u4F0F\u7B14 ${view2.review.promises.filter((q2) => q2.overdue).length}\u3002` }] : []
      ];
    },
    graph(view2, at, { add, edge }) {
      const byEvent = new Map(view2.events.map((e) => [e.id, e]));
      const p = view2.project;
      for (const t of p.passages) {
        const e = byEvent.get(t.event);
        if (!e || e.at > at) continue;
        const ref = add("passage", t.id, t.chapter ?? t.id, t, t.text, e.at);
        edge("event:" + t.event, ref, "scene");
        if (t.chapter) edge(add("chapter", t.chapter), ref, "contains");
      }
      if (at === view2.through) {
        p.promises.forEach((q, i) => {
          const state = view2.review.promises[i]?.state;
          const ref = add("promise", q.id ?? "@" + i, q.question, q, "", void 0, state);
          for (const anchor2 of [q.seed, ...q.evidence, q.payoff])
            if (anchor2) edge("passage:" + anchor2.passage, ref, "anchor");
        });
      }
    },
    removals: {
      promise: (p, id2) => {
        p.promises.forEach((q, i) => q.id ??= "@" + i);
        removeById(p.promises, id2);
      },
      passage: (p, id2) => removeById(p.passages, id2)
    },
    commands: {
      "chapter.append": operation(
        external_exports.object({
          op: external_exports.literal("chapter.append"),
          id: id.max(190),
          chapter: id.optional(),
          scene: id.optional(),
          at: fields3.horizon,
          actor: fields3.actions.element.shape.actor,
          track: id.optional(),
          detail: external_exports.string().trim().min(1).max(800).optional(),
          relation: external_exports.tuple([id, id, id]).optional(),
          messages: fields3.actions.element.shape.messages,
          sets: fields3.actions.element.shape.sets,
          paragraphs: external_exports.array(external_exports.string().trim().min(1)).min(1).max(500)
        }).strict(),
        "chapter.append(id,at,paragraphs:string[],chapter?,scene?,actor?,track?,detail?,relation?,messages?,sets?) \u8FFD\u52A0\u4E00\u573A\u6B63\u6587\u3002\u7701\u7565 chapter \u63A5\u4E0A\u672B\u7AE0\uFF0C\u65E0\u6B63\u6587\u4ECE\u7B2C\u4E00\u7AE0\u5F00\u59CB\u3002\u4EC5\u5F00\u65B0\u7AE0\u624D\u6362 chapter\uFF0C\u573A\u666F\u6807\u9898\u53E6\u586B scene\u3002\u6BCF\u573A\u7528\u65B0 id\uFF0C\u6BB5\u53F7 id-1\u3001id-2 \u7B49\uFF0C\u5171\u7528\u4E8B\u4EF6 scene-id\u3002actor \u7528\u4EBA\u7269 ID\uFF0Cdetail \u5199\u672C\u573A\u5173\u952E\u53D8\u5316\uFF0Crelation \u4E3A [\u4EBA\u7269ID,\u4EBA\u7269ID,\u5173\u7CFB]\u3002messages \u5982 [{to,via,memory:{note}}]\uFF0Csets \u4EC5\u7528\u5DF2\u5B9A\u4E49\u7684\u4E8B\u5B9E\u503C\u3002\u4FDD\u7559\u6B64\u524D\u6B63\u53F2\uFF0C\u4FEE\u6539\u65B0\u6BB5\u7528 passage.write\u3002",
        (p, op, version3) => {
          const event = "scene-" + op.id;
          const chapter = op.chapter ?? continuationTitle(p.passages);
          const used = new Set(p.passages.map((page) => page.id));
          if (p.actions.some((a) => a.id === event))
            throw Error("\u573A\u666F " + event + " \u5DF2\u5B58\u5728\u3002\u7EED\u5199\u8BF7\u6362\u573A\u666F id\uFF0C\u4FEE\u8BA2\u7528 passage.write \u6307\u5B9A\u6BB5\u843D id");
          const pages = op.paragraphs.map((text, i) => {
            const id2 = op.id + "-" + (i + 1);
            if (used.has(id2)) throw Error("\u6BB5\u843D " + id2 + " \u5DF2\u5B58\u5728\uFF0C\u8BF7\u4E3A\u65B0\u573A\u666F\u6362\u4E00\u4E2A id");
            return { id: id2, chapter, version: version3, text, event, reveals: [] };
          });
          p.horizon = Math.max(p.horizon, op.at);
          p.actions.push({
            id: event,
            at: op.at,
            actor: op.actor,
            messages: op.messages,
            sets: op.sets,
            fragment: {
              title: op.scene ?? chapter,
              track: op.track ?? "\u6B63\u6587",
              detail: op.detail ?? "\u521B\u4F5C\u573A\u666F",
              relation: op.relation
            }
          });
          p.passages.push(...pages);
        },
        { preserveHistory: true }
      ),
      "promise.defer": operation(
        external_exports.object({ op: external_exports.literal("promise.defer"), id }).strict(),
        "promise.defer(id) \u64A4\u9500\u56DE\u6536\u6807\u8BB0\uFF0C\u4FDD\u7559\u94FA\u57AB\u3001\u8BC1\u636E\u3001\u56DE\u6536\u7A97\u53E3\u548C\u6B63\u6587\u3002\u53EF\u6309\u5BA1\u6838\u610F\u89C1\u7EE7\u7EED\u6539\u5199\u6BB5\u843D\u3002",
        (p, op) => {
          const q = p.promises.find((q2, i) => (q2.id ?? "@" + i) === op.id);
          if (!q) throw Error("\u672A\u77E5\u4F0F\u7B14 " + op.id);
          delete q.payoff;
        }
      ),
      "promise.payoff": operation(
        external_exports.object({ op: external_exports.literal("promise.payoff"), id, ...reference.shape, passage: id.optional() }).strict(),
        "promise.payoff(id,quote,passage?) \u9010\u5B57\u7ED1\u5B9A\u56DE\u6536\u539F\u53E5\u3002\u7701\u7565 passage \u65F6\u53EA\u5339\u914D\u540C\u6279\u65B0\u5199\u4E14\u552F\u4E00\u7684\u6BB5\u843D\u3002",
        (p, op, version3) => {
          const q = p.promises.find((q2, i) => (q2.id ?? "@" + i) === op.id);
          if (!q) throw Error("\u672A\u77E5\u4F0F\u7B14 " + op.id);
          let passage2 = op.passage;
          if (!passage2) {
            const matches2 = p.passages.filter((t) => t.version === version3 && t.text.includes(op.quote));
            if (matches2.length !== 1)
              throw Error(
                matches2.length ? "\u56DE\u6536\u539F\u53E5\u5339\u914D\u591A\u6BB5\uFF0C\u8BF7\u6307\u5B9A passage" : "\u672A\u5339\u914D\u672C\u6279\u5199\u5165\u7684\u539F\u53E5\uFF0C\u8BF7\u9010\u5B57\u5F15\u7528\u6216\u6307\u5B9A\u539F\u6BB5 passage"
              );
            passage2 = matches2[0].id;
          }
          q.payoff = resolveQuote(p, { passage: passage2, quote: op.quote, version: op.version });
          const pos = p.passages.findIndex((t) => t.id === passage2);
          if (pos + 1 < q.earliest || p.passages.findIndex((t) => t.id === q.seed.passage) >= pos)
            throw Error("\u56DE\u6536\u6BB5\u5FC5\u987B\u5728\u94FA\u57AB\u4E4B\u540E\u4E14\u8FBE\u5230\u6700\u65E9\u6BB5\u5E8F " + q.earliest);
          for (const a of [q.seed, ...q.evidence]) {
            if (!a || p.passages.findIndex((t) => t.id === a.passage) > pos) throw Error("\u56DE\u6536\u524D\u5FC5\u987B\u8865\u9F50\u8BC1\u636E");
            resolveQuote(p, a);
          }
        }
      ),
      "promise.put": operation(
        external_exports.object({
          op: external_exports.literal("promise.put"),
          item: external_exports.object({
            id,
            question: id,
            seed: reference,
            evidence: external_exports.array(reference.nullable()),
            earliest: external_exports.number().int().nonnegative(),
            due: external_exports.number().int().nonnegative(),
            payoff: reference.optional()
          }).strict()
        }).strict(),
        "promise.put(item:{id,question,seed:{passage,quote},evidence:[],earliest,due,payoff?})\u3002earliest \u548C due \u662F\u4ECE 1 \u5F00\u59CB\u7684\u6BB5\u5E8F\u3002\u5F15\u7528\u5199\u5165\u540E\u7684\u539F\u53E5\uFF0C\u8BC1\u636E\u53EF\u7528 null \u5360\u4F4D\u3002",
        (p, op) => {
          const q = op.item;
          const item = fields3.promises.element.parse({
            ...q,
            seed: resolveQuote(p, q.seed),
            evidence: q.evidence.map((e) => e && resolveQuote(p, e)),
            payoff: q.payoff && resolveQuote(p, q.payoff)
          });
          const i = p.promises.findIndex((old, i2) => (old.id ?? "@" + i2) === q.id);
          if (i < 0) p.promises.push(item);
          else p.promises[i] = item;
        }
      ),
      "scene.describe": operation(
        external_exports.object({ op: external_exports.literal("scene.describe"), event: id, detail: external_exports.string().trim().min(1).max(800) }).strict(),
        "scene.describe(event,detail) \u4EC5\u66F4\u65B0\u5173\u8054\u6B63\u6587\u7684\u573A\u666F\u6458\u8981\uFF0C\u4FDD\u7559\u884C\u52A8\u65F6\u523B\u3001\u6D88\u606F\u3001\u7ED3\u679C\u4E0E\u5F15\u6587\u3002\u4E8B\u4EF6 ID \u89C1 changes.scenes\u3002",
        (p, op) => {
          const action2 = p.actions.find((a) => a.id === op.event);
          if (!action2?.fragment || !p.passages.some((page) => page.event === op.event))
            throw Error("\u672A\u627E\u5230\u5173\u8054\u6B63\u6587\u7684\u573A\u666F\u6458\u8981 " + op.event + "\uFF0C\u8BF7\u6838\u5BF9\u4E8B\u4EF6 ID");
          action2.fragment.detail = op.detail;
        }
      ),
      "passage.link": operation(
        external_exports.object({ op: external_exports.literal("passage.link"), ids: external_exports.array(id).min(1).max(500), event: id }).strict(),
        "passage.link(ids:[\u6BB5\u843Did],event) \u5C06\u540C\u4E00\u573A\u666F\u7684\u6BB5\u843D\u7ED1\u5B9A\u81F3\u6210\u529F\u4E8B\u4EF6\uFF0C\u4FDD\u7559\u539F\u6587\u548C\u5F15\u6587\u7248\u672C\u3002\u5148\u7528 event.put \u5B9A\u4E49\u573A\u666F\uFF0C\u6216\u590D\u7528\u5DF2\u6709\u884C\u52A8\u3002",
        (p, op) => {
          const pages = new Map(p.passages.map((page) => [page.id, page]));
          for (const id2 of op.ids) {
            const page = pages.get(id2);
            if (!page) throw Error("\u627E\u4E0D\u5230\u8981\u5173\u8054\u7684\u6BB5\u843D " + id2);
            page.event = op.event;
          }
        }
      ),
      "passage.write": operation(
        external_exports.object({
          op: external_exports.literal("passage.write"),
          id,
          chapter: id,
          text: external_exports.string().trim().min(1),
          event: id.optional(),
          reveals: external_exports.array(id).optional()
        }).strict(),
        "passage.write(id,chapter,text,event?,reveals?)",
        (p, op, version3) => {
          const old = p.passages.find((v) => v.id === op.id);
          const event = op.event ?? old?.event ?? "scene-" + op.id;
          if (!old && !op.event) {
            if (p.actions.some((a) => a.id === event)) throw Error("\u573A\u666F ID \u5DF2\u5B58\u5728\uFF0C\u8BF7\u660E\u786E\u6307\u5B9A event");
            p.actions.push({
              id: event,
              at: p.horizon,
              fragment: { title: op.chapter, track: "\u6B63\u6587", detail: "\u521B\u4F5C\u573A\u666F" }
            });
          }
          put(
            p.passages,
            {
              id: op.id,
              version: version3,
              text: op.text,
              chapter: op.chapter,
              event,
              reveals: op.reveals ?? old?.reveals ?? []
            },
            byId
          );
        }
      )
    },
    checks: {
      scenes: condition(
        external_exports.object({ kind: external_exports.literal("scenes"), after: fields3.horizon, count: external_exports.number().int().min(1).max(8) }).strict(),
        "scenes(after,count) \u4EC5\u7528\u4E8E\u7EA6\u5B9A\u6700\u4F4E\u573A\u6570\u65F6\u7684\u9A8C\u6536\u3002after \u586B\u8D77\u7A3F\u65F6\u6B63\u53F2 horizon\uFF0C\u6309\u6B64\u540E\u5DF2\u6709\u6B63\u6587\u7684\u6210\u529F\u4E3B\u573A\u666F\u8BA1\u6570\u3002\u591A\u6BB5\u4ECD\u7B97\u4E00\u573A\uFF0C\u4E0D\u8BA1\u573A\u5916\u884C\u52A8\u3002",
        (view2, c) => {
          const actual = countScenes(view2, c.after);
          return {
            ok: actual >= c.count,
            actual,
            ...actual < c.count && {
              reason: "\u8FD8\u5DEE " + (c.count - actual) + " \u573A\u6B63\u6587\u3002\u7528\u6700\u65B0 draft \u7EE7\u7EED chapter.append\uFF0C\u65E0\u9700\u4E2D\u9014\u9001\u5BA1\u3002"
            }
          };
        }
      ),
      promise: condition(
        external_exports.object({ kind: external_exports.literal("promise"), id, state: id }).strict(),
        "promise(id,state) \u72B6\u6001\u4E3A\u5DF2\u57CB\u8BBE\u3001\u5F85\u8DDF\u8FDB\u3001\u53EF\u56DE\u6536\u3001\u5DF2\u56DE\u6536\u6216\u5F85\u590D\u6838\u3002\u53EA\u8981\u6C42\u5C1A\u672A\u63ED\u6653\u53EF\u7528 open\u3002",
        (view2, c) => {
          const p = view2.project;
          const index = p.promises.findIndex((q, i) => (q.id ?? "@" + i) === c.id);
          const actual = index >= 0 ? view2.review.promises[index]?.state : void 0;
          const ok = c.state === "open" ? actual === "\u5DF2\u57CB\u8BBE" || actual === "\u5F85\u8DDF\u8FDB" || actual === "\u53EF\u56DE\u6536" : actual === c.state;
          return { ok, actual: actual ?? null };
        }
      ),
      passage: condition(
        external_exports.object({ kind: external_exports.literal("passage"), id, contains: external_exports.string().min(1) }).strict(),
        "passage(id,contains)",
        (view2, c) => {
          const p = view2.project;
          return { ok: !!p.passages.find((v) => v.id === c.id)?.text.includes(c.contains) };
        }
      )
    }
  };

  // src/project/media.ts
  var mediaTypes = {
    "image/jpeg": "image",
    "image/png": "image",
    "image/webp": "image",
    "audio/mpeg": "audio",
    "audio/wav": "audio",
    "audio/ogg": "audio",
    "video/mp4": "video",
    "video/webm": "video"
  };
  var mediaLimit = 8 * 1024 * 1024;
  var extensions = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    wav: "audio/wav",
    mp3: "audio/mpeg",
    ogg: "audio/ogg",
    mp4: "video/mp4",
    webm: "video/webm"
  };
  var acceptMedia = [
    ...Object.keys(mediaTypes),
    ...Object.keys(extensions).map((ext) => "." + ext)
  ].join(",");
  var assetTarget = (l) => (l.kind === "person" ? "character" : l.kind) + ":" + l.id;

  // src/plugins/assets.ts
  var fields4 = schema.shape;
  var assets = {
    id: "assets",
    appliesTo: (v, at) => v.project.assets.length > 0,
    nodes: ["asset"],
    panels: [
      {
        id: "assets",
        title: "\u7D20\u6750",
        order: 75,
        rows: ({ project: project2 }) => project2.assets.map((a) => ({
          title: a.name + " \xB7 " + a.kind + " v" + (a.revision ?? 1),
          detail: [a.target, a.uri, a.credit].filter(Boolean).join(" \xB7 "),
          event: a.links?.find((l) => l.kind === "event")?.id
        }))
      }
    ],
    context: ({ view: view2 }) => [{ priority: 10, text: `\u7D20\u6750\u7248\u672C ${view2.project.assets.length}\u3002` }],
    graph(view2, at, { add, edge }) {
      const p = view2.project;
      if (at === view2.through) {
        p.assets.forEach((asset, i) => {
          const ref = add("asset", assetId(asset, i), asset.name, asset);
          for (const l of asset.links ?? []) edge(ref, assetTarget(l), "asset");
        });
      }
    },
    removals: {
      asset: (p, id2) => {
        const index = p.assets.findIndex((a, i) => assetId(a, i) === id2);
        if (index < 0) throw Error("\u672A\u627E\u5230\u7D20\u6750\u7248\u672C\uFF0C\u8BF7\u7528 asset: \u540E\u7684\u5B8C\u6574 mediaId@\u7248\u672C " + id2);
        p.assets.forEach((a, i) => a.mediaId ??= "@" + i);
        p.assets.splice(index, 1);
      }
    },
    commands: {
      "asset.unlink": operation(
        external_exports.object({
          op: external_exports.literal("asset.unlink"),
          id: external_exports.string().trim().min(1).max(224),
          ref: external_exports.string().regex(/^(character|faction|object|location|lore|thread|passage|chapter|event|other):.+$/s).max(210)
        }).strict(),
        'asset.unlink(id,ref) \u89E3\u9664\u67D0\u7D20\u6750\u7248\u672C\u5230\u4E00\u4E2A\u5BF9\u8C61\u7684\u5173\u8054\uFF0C\u5982 id:"\u56FE@1",ref:"character:\u7532"\u3002\u4FDD\u7559\u7D20\u6750\u53CA\u5176\u4ED6\u94FE\u63A5\u3002',
        (p, c) => {
          const asset = p.assets.find((a, i) => assetId(a, i) === c.id);
          if (!asset?.links) throw Error("\u672A\u627E\u5230\u8BE5\u7D20\u6750\u5173\u8054 " + c.id);
          const keep = asset.links.filter((l) => assetTarget(l) !== c.ref);
          if (keep.length === asset.links.length) throw Error("\u7D20\u6750\u672A\u5173\u8054\u5230 " + c.ref);
          asset.links = keep;
        }
      ),
      "asset.put": operation(
        external_exports.object({
          op: external_exports.literal("asset.put"),
          item: fields4.assets.removeDefault().element.extend({ mediaId: id })
        }).strict(),
        'asset.put(item:{mediaId,name,kind,target,uri,credit,revision?,links?}) kind \u9009 image/audio/video/model3d/other\u3002\u7528 links:[{kind:"character",id:"\u4EBA\u7269ID"}] \u5173\u8054\u6863\u6848\uFF0C\u652F\u6301\u5168\u90E8\u516D\u7C7B\u5B9E\u4F53\u3002target \u662F\u7528\u9014\u8BF4\u660E\u3002\u53EA\u767B\u8BB0\u4F5C\u8005\u63D0\u4F9B\u7684\u7D20\u6750\uFF0C\u4E0D\u7F16\u9020\u8DEF\u5F84\u3002\u79FB\u9664\u6307\u5B9A\u7248\u672C\u7528 {op:"remove",type:"asset",id:"mediaId@1"}\uFF0C\u4FDD\u7559\u6587\u4EF6\u53CA\u5176\u4ED6\u7248\u672C\u3002',
        (p, op) => {
          put(p.assets, op.item, (v) => JSON.stringify([v.mediaId, v.revision ?? 1]));
        }
      )
    },
    checks: {}
  };

  // src/plugins/index.ts
  var builtin = [
    simulation,
    anchors,
    perspectivesDomain,
    responses,
    characters,
    narrative,
    assets,
    tasks,
    workbench,
    geography,
    society,
    storylines,
    agency,
    diplomacy,
    opportunities,
    routines
  ];
  var defaults = new Registry(builtin);

  // src/project/schema.ts
  function scenario(project2, registry = defaults) {
    const { world, branch, domains, actions, goals, rules, extensions: extensions2 = {} } = project2;
    const extra = Object.keys(extensions2).sort().flatMap((key2) => {
      const pin = extensions2[key2], provider = registry.domains.find((d) => d.id === key2)?.simulation;
      if (!provider || provider.version !== pin.version)
        throw Error("\u7F3A\u5C11\u63A8\u6F14\u63D2\u4EF6\u6216\u7248\u672C\u4E0D\u7B26 " + key2 + "@" + pin.version);
      const copy = structuredClone(project2);
      const additions = compiledActions.parse(provider.compile(copy.extensions[key2].data, copy));
      for (const action2 of additions)
        if (!action2.id.startsWith(key2 + ":")) throw Error("\u63A8\u6F14\u884C\u52A8\u7F3A\u5C11\u63D2\u4EF6\u524D\u7F00 " + key2);
      return additions;
    });
    if (actions.length + extra.length > 5e3) throw Error("\u5408\u8BA1\u884C\u52A8\u8D85\u8FC7 5000");
    return { world, branch, domains, actions: [...actions, ...extra], goals, rules };
  }
  function evaluate(input, registry = defaults) {
    const project2 = parseProject(input);
    return finishProject(project2, advance(scenario(project2, registry), project2.horizon, { budget: 5e3 }));
  }
  function parseProject(input) {
    const project2 = schema.parse(input);
    const { promises } = project2;
    const refs = [
      ...(project2.relations ?? []).map((r) => "relation:" + r.id),
      ...(project2.entities ?? []).map((e) => e.kind + ":" + e.id),
      ...promises.map((q, i) => "promise:" + (q.id ?? "@" + i)),
      ...project2.assets.map((v, i) => "asset:" + assetId(v, i))
    ];
    if (new Set(refs).size !== refs.length) throw Error("\u5BF9\u8C61\u5F15\u7528\u91CD\u590D");
    const known = new Set(refs);
    const actions = new Map(project2.actions.map((a) => [a.id, a]));
    for (const r of project2.relations ?? []) {
      if (!known.has(r.from) || !known.has(r.to) || r.from === r.to)
        throw Error("\u5173\u7CFB\u4E24\u7AEF\u987B\u4E3A\u4E0D\u540C\u7684\u5DF2\u6709\u5B9E\u4F53\uFF0C\u4F7F\u7528 \u7C7B\u578B:ID \xB7 " + r.id);
      if (r.membership && (!/^(character|faction):/.test(r.from) || !r.to.startsWith("faction:")))
        throw Error("\u96B6\u5C5E\u5173\u7CFB\u987B\u4ECE\u4EBA\u7269\u6216\u4E0B\u5C5E\u52BF\u529B\u6307\u5411\u6240\u5C5E\u52BF\u529B \xB7 " + r.id);
      if (r.event && !actions.has(r.event)) throw Error("\u5173\u7CFB\u4F9D\u636E\u4E8B\u4EF6\u4E0D\u5B58\u5728 \xB7 " + r.event);
    }
    for (const a of actions.values()) {
      const origin = a.fragment?.origin;
      if (!origin) continue;
      const source = actions.get(origin);
      if (!source || source.at > a.at || source.id === a.id || source.fragment?.offstage)
        throw Error("\u6240\u6302\u63A5\u7684\u573A\u666F\u987B\u4E3A\u540C\u523B\u6216\u66F4\u65E9\u7684\u4E3B\u573A\u666F \xB7 " + origin);
    }
    return project2;
  }
  function finishProject(project2, run) {
    const { world, branch, passages, promises } = project2;
    if (run.paused) throw Error("\u63A8\u6F14\u8D85\u51FA 5000 \u8F6E\uFF0C\u8BF7\u7F29\u77ED\u8303\u56F4");
    const { events, through, waiting } = run;
    const review = readWork({ id: world, world, branch, passages, promises }, run);
    return { project: project2, events, through, waiting, review };
  }

  // src/studio/ui.ts
  function el(tag, cls = "", ...children) {
    const node = document.createElement(tag);
    node.className = cls;
    node.append(...children);
    return node;
  }
  var row = (...c) => el("div", "row", ...c);
  var bar = (...c) => el("div", "bar", ...c);
  var panel = (...c) => el("section", "panel stack", ...c);
  var stack = (...c) => el("div", "stack", ...c);
  var title = (s) => el("h2", "", s);
  var hint = (s) => el("p", "muted", s);
  var pill = (s, warn = false) => el("span", warn ? "pill warn" : "pill", s);
  function notify(error) {
    const d = document.querySelector("dialog");
    document.querySelector(".toast")?.remove();
    const toast = el("div", "toast", String(error));
    toast.setAttribute("role", "status");
    (d.open ? d : document.body).append(toast);
    setTimeout(() => toast.remove(), 5500);
  }
  function btn(text, fn, cls = "") {
    const b = document.createElement("button");
    b.textContent = text;
    b.className = cls;
    b.type = "button";
    b.onclick = async () => {
      b.disabled = true;
      try {
        await fn();
      } catch (e) {
        notify(e);
      } finally {
        b.disabled = false;
      }
    };
    return b;
  }
  function select(options, value3, change) {
    const s = document.createElement("select");
    for (const [v, t] of options) s.add(new Option(t, v));
    s.value = value3;
    s.onchange = () => change?.(s.value);
    return s;
  }
  function form(name4, fields5, done, submit2 = "\u5E94\u7528\u5230\u8349\u7A3F") {
    const d = document.querySelector("dialog");
    const inputs = {};
    const content = stack(title(name4));
    for (const [key2, [label3, value3 = "", mode]] of Object.entries(fields5)) {
      const input = Array.isArray(mode) ? select(mode, value3) : document.createElement(mode ? "textarea" : "input");
      if (input instanceof HTMLTextAreaElement) input.rows = Number(mode);
      input.value = value3;
      inputs[key2] = input;
      content.append(el("label", "", label3, input));
    }
    content.append(
      bar(
        btn("\u53D6\u6D88", () => d.close()),
        btn(
          submit2,
          async () => {
            const data = Object.fromEntries(Object.entries(inputs).map(([k, i]) => [k, i.value]));
            await done(data);
            d.close();
          },
          "primary"
        )
      )
    );
    d.replaceChildren(content);
    d.showModal();
  }
  function details(label3, value3) {
    return el("details", "", el("summary", "", label3), el("pre", "", JSON.stringify(value3, null, 2)));
  }

  // src/studio/assets.ts
  function references(a) {
    return a.links?.length ? a.links : [{ kind: "other", id: a.target }];
  }
  var kinds2 = { image: "\u56FE\u7247", audio: "\u97F3\u9891", video: "\u89C6\u9891", model3d: "3D \u6A21\u578B", other: "\u5176\u4ED6" };
  function library(p, sim, change, remove) {
    const targets = [];
    const add = (kind, id2, label3, version3) => targets.push({ label: label3, ref: { kind, id: id2, version: version3 } });
    p.passages.forEach(
      (v, i) => add("passage", v.id, "\u7B2C " + (i + 1) + " \u6BB5 \xB7 " + v.text.slice(0, 18), v.version)
    );
    for (const c of new Set(p.passages.map((v) => v.chapter))) if (c) add("chapter", c, "\u7AE0\u8282 \xB7 " + c);
    for (const e of sim.events) add("event", e.id, "T" + e.at + " \xB7 " + (e.fragment?.title ?? e.id));
    for (const n of new Set(
      sim.events.flatMap((e) => [
        e.actor,
        ...e.messages.map((m) => m.to),
        ...e.fragment?.relation?.slice(0, 2) ?? []
      ])
    ))
      if (n) add("person", n, "\u4EBA\u7269 \xB7 " + n);
    for (const n of new Set(sim.events.map((e) => e.fragment?.track))) if (n) add("thread", n, "\u6545\u4E8B\u7EBF \xB7 " + n);
    const choices = [["", "\u5176\u4ED6\u5BF9\u8C61"], ...targets.map((t, i) => [String(i), t.label])];
    function parse(d) {
      return d.ref ? targets[Number(d.ref)].ref : { kind: "other", id: d.target };
    }
    function edit5(i) {
      const old = i === void 0 ? void 0 : p.assets[i];
      form(
        old ? "\u767B\u8BB0\u65B0\u7248\u672C" : "\u5173\u8054\u7D20\u6750",
        {
          name: ["\u540D\u79F0", old?.name],
          kind: ["\u7C7B\u578B", old?.kind ?? "image", Object.entries(kinds2)],
          ...old ? {} : {
            ref: ["\u5173\u8054\u5BF9\u8C61", "", choices],
            target: ["\u5176\u4ED6\u5BF9\u8C61\u540D\u79F0"]
          },
          uri: ["\u8DEF\u5F84\u6216 URL", old?.uri],
          credit: ["\u6765\u6E90\u4E0E\u6388\u6743", old?.credit]
        },
        (d) => change((c) => {
          const links = old ? references(old) : [parse(d)];
          const mediaId = old?.mediaId ?? crypto.randomUUID();
          if (old && i !== void 0) Object.assign(c.assets[i], { mediaId, revision: old.revision ?? 1 });
          const revision = 1 + Math.max(0, ...c.assets.filter((a) => a.mediaId === mediaId).map((a) => a.revision ?? 1));
          c.assets.push({
            name: d.name,
            kind: d.kind,
            target: links[0].id,
            uri: d.uri,
            credit: d.credit,
            links,
            revision,
            mediaId
          });
        })
      );
    }
    const list3 = stack(), filter = document.createElement("input");
    filter.placeholder = "\u641C\u7D22\u7D20\u6750\u3001\u5BF9\u8C61\u6216\u6388\u6743";
    function render() {
      list3.replaceChildren();
      p.assets.forEach((a, i) => {
        const links = references(a);
        const info = links.map((ref) => {
          const t = targets.find((t2) => t2.ref.kind === ref.kind && t2.ref.id === ref.id);
          const stale = ref.kind !== "other" && (!t || ref.version && ref.version !== t.ref.version);
          return { label: t?.label ?? ref.id, stale };
        });
        if (![a.name, a.uri, a.credit, ...info.map((l) => l.label)].join(" ").includes(filter.value)) return;
        const item = stack(
          bar(
            title(a.name),
            row(
              pill(kinds2[a.kind] + " \xB7 v" + (a.revision ?? 1)),
              btn("\u767B\u8BB0\u65B0\u7248\u672C", () => edit5(i)),
              remove("assets", i)
            )
          ),
          hint(a.uri),
          hint(a.credit || "\u6765\u6E90\u4E0E\u6388\u6743\u5F85\u786E\u8BA4")
        );
        info.forEach(
          ({ label: label3, stale }, j) => item.append(
            bar(
              label3,
              row(
                ...stale ? [pill("\u9700\u590D\u6838", true)] : [],
                ...links.length > 1 ? [
                  btn(
                    "\u89E3\u9664\u5173\u8054",
                    () => change((c) => {
                      const keep = links.filter((_, k) => k !== j);
                      Object.assign(c.assets[i], { target: keep[0].id, links: keep });
                    })
                  )
                ] : []
              )
            )
          )
        );
        item.append(
          btn(
            "\u5173\u8054\u5176\u4ED6\u5BF9\u8C61",
            () => form(
              "\u5173\u8054\u5176\u4ED6\u5BF9\u8C61",
              { ref: ["\u5173\u8054\u5BF9\u8C61", "", choices], target: ["\u5176\u4ED6\u5BF9\u8C61\u540D\u79F0"] },
              (d) => change((c) => {
                const ref = parse(d);
                c.assets[i].links = [...links.filter((v) => v.kind !== ref.kind || v.id !== ref.id), ref];
              })
            )
          )
        );
        list3.append(el("div", "item", item));
      });
      if (!list3.childElementCount) list3.append(hint("\u6682\u65E0\u5339\u914D\u7D20\u6750"));
    }
    filter.oninput = render;
    render();
    return panel(
      bar(
        title("\u7D20\u6750\u7D22\u5F15"),
        filter,
        btn("\u5173\u8054\u7D20\u6750", () => edit5(), "primary")
      ),
      hint("\u8BB0\u5F55\u6587\u4EF6\u4F4D\u7F6E\u548C\u6388\u6743\uFF0C\u539F\u59CB\u6587\u4EF6\u8BF7\u53E6\u884C\u4FDD\u5B58\u3002\u65B0\u7248\u672C\u4FDD\u7559\u65E7\u7248\u767B\u8BB0\u3002"),
      list3
    );
  }

  // src/studio/writing.ts
  var cursor = () => ({ id: "", start: 0, end: 0, focus: false, lens: "\u8BFB\u5230\u8FD9\u91CC", actor: "" });
  function writing(p, s, c, save, redraw, tools, trace, canon, pin) {
    const pages = p.passages;
    const byId2 = new Map(s.events.map((e) => [e.id, e]));
    const nav = el("aside", "outline"), paper = el("section", "paper"), side = el("aside", "inspector stack");
    const desk = el("div", "desk", nav, paper, side);
    const inputs = [], links = [];
    const label3 = el("small"), heading = el("h1"), count = hint("");
    const focus = btn(c.focus ? "\u9000\u51FA\u4E13\u6CE8" : "\u4E13\u6CE8", () => {
      c.focus = !c.focus;
      redraw();
    });
    desk.classList.toggle("quiet", c.focus);
    const lookup = document.createElement("input");
    lookup.placeholder = "\u67E5\u627E\u7AE0\u8282\u6216\u539F\u53E5";
    lookup.setAttribute("aria-label", "\u67E5\u627E\u7AE0\u8282\u6216\u539F\u53E5");
    const matches2 = stack();
    lookup.oninput = () => {
      matches2.replaceChildren();
      const text = lookup.value.trim();
      if (!text) return;
      const found = pages.map((p2, j) => ({ p: p2, j, at: p2.text.indexOf(text) })).filter((r) => r.at >= 0 || r.p.chapter?.includes(text));
      matches2.append(hint(found.length + " \u5904\u5339\u914D"));
      for (const { p: p2, j, at } of found.slice(0, 30))
        matches2.append(
          btn(
            j + 1 + " \xB7 " + p2.text.slice(Math.max(0, at - 4), Math.max(0, at) + 18),
            () => jump(j, Math.max(0, at), at < 0 ? 0 : at + text.length)
          )
        );
    };
    const find = el("details", "find", el("summary", "", "\u67E5\u627E"), lookup, matches2);
    paper.append(bar(label3, find, focus), heading);
    desk.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && c.focus && !e.isComposing) {
        c.focus = false;
        redraw();
      }
    });
    nav.append(title("\u7AE0\u4E0E\u573A\u666F"));
    let index = Math.max(
      0,
      pages.findIndex((x) => x.id === c.id)
    );
    const jump = (i, start2 = 0, end = start2) => {
      const t = inputs[i];
      t.focus({ preventScroll: true });
      t.setSelectionRange(start2, end);
      find.removeAttribute("open");
      t.scrollIntoView({ block: "center" });
    };
    function describe(i) {
      const v = pages[i];
      if (!v) return;
      index = i;
      c.id = v.id;
      const event = byId2.get(v.event);
      label3.textContent = "\u7B2C " + (i + 1) + " \u6BB5\u3000/\u3000" + pages.length + "\u3000\xB7\u3000" + (event ? "T" + event.at : "\u672A\u5173\u8054");
      heading.textContent = pages[0]?.chapter || "\u6B63\u6587";
      links.forEach((b, j) => {
        b.classList.toggle("active", j === i);
        inputs[j].classList.toggle("selected", j === i);
      });
      const link = links[i];
      if (link && link.offsetParent) {
        const rect = link.getBoundingClientRect(), bounds = nav.getBoundingClientRect();
        if (rect.top < bounds.top || rect.bottom > bounds.bottom)
          nav.scrollTop += rect.top - bounds.top - nav.clientHeight / 2;
      }
      const review = readWork({ ...p, id: p.world }, { ...s, world: p.world, branch: p.branch }, i + 1);
      const log = { ...s, world: p.world, branch: p.branch };
      const name4 = (id2) => byId2.get(id2)?.fragment?.title ?? id2;
      const body = stack();
      const lenses = ["\u8BFB\u5230\u8FD9\u91CC", "\u4EBA\u7269\u6240\u77E5", "\u4F5C\u8005\u5E55\u540E"];
      side.replaceChildren(
        row(
          ...lenses.map(
            (l) => btn(
              l,
              () => {
                c.lens = l;
                describe(i);
              },
              c.lens === l ? "active" : ""
            )
          )
        ),
        body
      );
      if (c.lens === lenses[0]) {
        body.append(
          hint("\u62AB\u9732\u622A\u81F3\u7B2C " + (i + 1) + " \u6BB5"),
          el("p", "", review.disclosed.map(name4).join("\u3001") || "\u6682\u65E0\u62AB\u9732")
        );
      } else if (!event || event.status !== "success") body.append(hint("\u672C\u6BB5\u7F3A\u5C11\u6709\u6548\u573A\u666F\uFF0C\u8BF7\u91CD\u65B0\u5173\u8054\u4E8B\u4EF6"));
      else if (c.lens === lenses[1]) {
        const actors = [...new Set(s.events.flatMap((e) => e.messages.map((m) => m.to)))];
        const who = c.actor || event.actor || actors[0];
        if (who) {
          body.append(
            select(
              [.../* @__PURE__ */ new Set([...actors, who])].map((a) => [a, a + " \xB7 \u622A\u81F3 T" + event.at]),
              who,
              (v2) => {
                c.actor = v2;
                describe(i);
              }
            )
          );
          const messages2 = observe(log, who, event.at);
          if (!messages2.length) body.append(hint("\u5C1A\u672A\u6536\u5230\u6D88\u606F"));
          for (const m of messages2.slice(-6).reverse())
            body.append(
              stack(
                hint("T" + m.at + " \xB7 " + m.via),
                el(
                  "p",
                  "",
                  m.fragment?.detail || Object.entries(m.beliefs).map(([k, v2]) => k + " \xB7 " + v2).join("\u3001") || "\u65E0\u5185\u5BB9"
                )
              )
            );
        } else body.append(hint("\u6CA1\u6709\u4EBA\u7269\u89C2\u5BDF\u8BB0\u5F55"));
      } else {
        for (const e of explain(log, event.id).reverse()) {
          body.append(btn("T" + e.at + " \xB7 " + name4(e.id), () => trace(e.id, e.at)));
          if (e.causes.length) body.append(hint("\u524D\u56E0\u3000" + e.causes.map(name4).join("\u3001")));
          if (e.informedBy.length) body.append(hint("\u6D88\u606F\u3000" + e.informedBy.map(name4).join("\u3001")));
        }
      }
      const clues = stack();
      let visible = 0;
      for (const r of p.promises) {
        const seed = pages.findIndex((x) => x.id === r.seed.passage);
        if (seed > i) continue;
        const state = review.promises[visible++];
        if (!state) continue;
        const group2 = stack(bar(r.question, pill(state.state, state.state === "\u5F85\u590D\u6838")));
        for (const [label4, a] of [
          ["\u94FA\u57AB", r.seed],
          ...r.evidence.map((a2, k) => ["\u8BC1\u636E " + (k + 1), a2]),
          ["\u5151\u73B0", r.payoff]
        ]) {
          if (!a) continue;
          const idx = pages.findIndex((x) => x.id === a.passage);
          if (idx < 0 || idx > i) continue;
          const t = pages[idx];
          const at = t.text.indexOf(a.quote);
          const valid = t.version === a.version && at >= 0 && byId2.get(t.event)?.status === "success";
          group2.append(
            btn(
              label4 + " \xB7 " + (valid ? "" : "\u9700\u590D\u6838 \xB7 ") + a.quote,
              () => jump(idx, valid ? at : 0, valid ? at + a.quote.length : 0)
            )
          );
        }
        if (state.overdue) group2.append(hint("\u5DF2\u5230\u9884\u8BA1\u56DE\u6536\u6BB5\u5E8F " + r.due));
        clues.append(group2);
      }
      const assets2 = p.assets.filter(
        (a) => references(a).some(
          (r) => r.kind === "passage" && r.id === v.id || r.kind === "event" && r.id === v.event || r.kind === "chapter" && r.id === v.chapter || r.kind === "thread" && r.id === event?.fragment?.track || r.kind === "person" && r.id === event?.actor
        )
      );
      if (assets2.length) {
        const group2 = el("details", "", el("summary", "", "\u5173\u8054\u7D20\u6750 \xB7 " + assets2.length));
        for (const asset of assets2)
          group2.append(hint(asset.name + " \xB7 v" + (asset.revision ?? 1) + " \xB7 " + asset.uri));
        side.append(group2);
      }
      if (clues.childElementCount) side.append(hint("\u4F5C\u8005\u4F0F\u7B14"), clues);
      side.append(
        row(
          btn("\u9009\u53E5\u4F5C\u8BC1", () => {
            const quote = v.text.slice(c.start, c.end);
            if (!quote.trim()) throw Error("\u8BF7\u5148\u5728\u6B63\u6587\u9009\u4E2D\u4E00\u53E5\u8BDD");
            form(
              "\u5C06\u9009\u53E5\u4F5C\u4E3A\u8BC1\u636E",
              {
                question: ["\u5173\u8054\u4F0F\u7B14", "", p.promises.map((r, j) => [String(j), r.question])],
                quote: ["\u539F\u6587\u6458\u5F55", quote]
              },
              (d) => {
                const target = p.promises[Number(d.question)];
                if (!target || !d.question) throw Error("\u8BF7\u5148\u5728\u4E16\u754C\u4E2D\u6DFB\u52A0\u4F0F\u7B14");
                if (!d.quote.trim() || !v.text.includes(d.quote)) throw Error("\u8BF7\u4F7F\u7528\u5F53\u524D\u6BB5\u843D\u539F\u53E5");
                const a = { passage: v.id, quote: d.quote, version: v.version };
                const k = target.evidence.indexOf(null);
                target.evidence[k < 0 ? target.evidence.length : k] = a;
                save();
                describe(i);
              }
            );
          }),
          btn("\u6307\u5B9A DSH \u9009\u6BB5", async () => {
            if (!canon()) throw Error("\u8BF7\u5148\u91C7\u7EB3\u672C\u673A\u7A3F\uFF0CDSH \u53EA\u80FD\u8BFB\u53D6\u6B63\u53F2");
            const actor = c.actor || event?.actor || s.events.flatMap((e) => e.messages)[0]?.to;
            if (c.lens === "\u4EBA\u7269\u6240\u77E5" && !actor) throw Error("\u8BF7\u5148\u9009\u62E9\u4EBA\u7269");
            await pin(v.id, c.start, c.end, c.lens === "\u4EBA\u7269\u6240\u77E5" ? actor : void 0);
          }),
          btn("\u590D\u5236 DSH \u5F15\u7528", async () => {
            const base2 = canon();
            if (!base2) throw Error("\u8BF7\u5148\u91C7\u7EB3\u672C\u673A\u7A3F\uFF0CDSH \u53EA\u80FD\u8BFB\u53D6\u6B63\u53F2");
            await navigator.clipboard.writeText(
              "\u8BF7\u8C03\u7528 world_scene \u8BFB\u53D6\u4EE5\u4E0B\u53C2\u6570\u5BF9\u5E94\u7684\u6B63\u53F2\u6BB5\u843D " + JSON.stringify({
                passage: v.id,
                base: base2,
                ...c.lens === "\u4EBA\u7269\u6240\u77E5" ? { actor: c.actor || event?.actor || s.events.flatMap((e) => e.messages)[0]?.to } : {}
              })
            );
            notify("\u5DF2\u590D\u5236\uFF0C\u8BF7\u7C98\u8D34\u5230\u7ED1\u5B9A\u672C\u4E66\u7684 DSH \u5BF9\u8BDD");
          })
        ),
        tools(i)
      );
      count.textContent = pages.reduce((n, v2) => n + v2.text.length, 0) + " \u5B57\u3000\xB7\u3000\u56DE\u8F66\u5206\u6BB5\uFF0CShift + \u56DE\u8F66\u6362\u884C";
    }
    function insert(i, text, chapter) {
      const id2 = crypto.randomUUID(), event = "\u573A\u666F-" + id2;
      p.actions.push({
        id: event,
        at: p.horizon,
        fragment: { track: "\u6B63\u6587", title: chapter, detail: "\u6B63\u6587\u573A\u666F" }
      });
      pages.splice(i, 0, { id: id2, event, version: crypto.randomUUID(), chapter, text, reveals: [] });
      Object.assign(c, { id: id2, start: 0, end: 0 });
    }
    let timer = 0;
    function bind(i, t) {
      const v = pages[i];
      const remember = () => {
        if (c.id === v.id) {
          c.start = t.selectionStart;
          c.end = t.selectionEnd;
        }
      };
      t.onfocus = () => {
        if (index !== i) describe(i);
        remember();
      };
      t.onselect = remember;
      t.onkeyup = remember;
      t.onpointerup = remember;
      t.onblur = remember;
      t.oninput = (event) => {
        if (t.value === v.text) return;
        v.text = t.value;
        v.version = crypto.randomUUID();
        remember();
        save();
        if (byId2.get(v.event)?.fragment?.track === "\u6B63\u6587" || !byId2.has(v.event))
          links[i].textContent = i + 1 + "\u3000" + (v.text.slice(0, 14) || "\u65B0\u6BB5\u843D");
        window.clearTimeout(timer);
        if (event?.isComposing) return;
        timer = window.setTimeout(() => {
          if (desk.isConnected) describe(index);
        }, 300);
      };
      t.addEventListener("compositionend", () => {
        if (desk.isConnected) describe(index);
      });
      t.onkeydown = (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          const tail = t.value.slice(t.selectionEnd);
          const head = t.value.slice(0, t.selectionStart);
          if (head !== v.text) {
            v.text = head;
            v.version = crypto.randomUUID();
          }
          insert(i + 1, tail, v.chapter || "\u6B63\u6587");
          save();
          redraw();
        } else if (e.key === "Backspace" && i > 0 && !t.value) {
          e.preventDefault();
          pages.splice(i, 1);
          const prev = pages[i - 1];
          Object.assign(c, { id: prev.id, start: prev.text.length, end: prev.text.length });
          save();
          redraw();
        } else if (e.key === "ArrowUp" && i && t.selectionEnd === 0) {
          e.preventDefault();
          jump(i - 1, pages[i - 1].text.length);
        } else if (e.key === "ArrowDown" && i + 1 < pages.length && t.selectionStart === t.value.length) {
          e.preventDefault();
          jump(i + 1);
        }
      };
    }
    pages.forEach((v, i) => {
      const t = document.createElement("textarea");
      t.value = v.text;
      t.rows = 1;
      t.className = "prose";
      t.placeholder = "\u63A5\u7740\u5199\u2026";
      t.setAttribute("aria-label", "\u7B2C " + (i + 1) + " \u6BB5\u6B63\u6587");
      inputs.push(t);
      bind(i, t);
      const chapter = v.chapter || "\u6B63\u6587";
      if (!i || chapter !== (pages[i - 1].chapter || "\u6B63\u6587")) {
        nav.append(hint(chapter));
        if (i) paper.append(title(chapter));
      }
      const f = byId2.get(v.event)?.fragment;
      const b = btn(
        i + 1 + "\u3000" + (f?.track !== "\u6B63\u6587" && f?.title || v.text.slice(0, 14) || "\u65B0\u6BB5\u843D"),
        () => jump(i)
      );
      links.push(b);
      nav.append(b);
      paper.append(el("article", "", t));
    });
    if (!pages.length) {
      heading.textContent = "\u7B2C\u4E00\u7AE0";
      const t = document.createElement("textarea");
      t.placeholder = "\u4ECE\u4E00\u53E5\u8BDD\u5F00\u59CB\u4F60\u7684\u6545\u4E8B\u2026";
      t.className = "prose";
      t.rows = 3;
      t.setAttribute("aria-label", "\u7B2C 1 \u6BB5\u6B63\u6587");
      paper.append(el("article", "", t));
      side.append(title("\u5F00\u59CB\u521B\u4F5C"), hint("\u53EF\u76F4\u63A5\u5199\u5165\u6B63\u6587\uFF0C\u6216\u5148\u5728\u4E16\u754C\u4E2D\u5EFA\u7ACB\u4EBA\u7269\u4E0E\u4E8B\u4EF6\u3002"), tools(0));
      t.oninput = () => {
        if (!t.value) return;
        insert(0, t.value, "\u7B2C\u4E00\u7AE0");
        c.start = c.end = t.selectionEnd;
        inputs.push(t);
        const b = btn("1\u3000\u7B2C\u4E00\u7AE0", () => jump(0));
        links.push(b);
        nav.append(b);
        bind(0, t);
        save();
        describe(0);
      };
    } else {
      const resume = c.id === pages[index].id;
      describe(index);
      if (resume) {
        const { start: start2, end } = c;
        queueMicrotask(() => {
          if (desk.isConnected) jump(index, start2, end);
        });
      }
    }
    paper.append(count);
    return desk;
  }

  // src/studio/trial.ts
  var status2 = { success: "\u6210\u529F", failed: "\u53D7\u963B", expired: "\u8FC7\u671F" };
  function consequences(before, next) {
    const events = new Map(before?.events.map((e) => [e.id, e]));
    const changes = stack(), results = stack();
    for (const e of next.events) {
      const old = events.get(e.id);
      events.delete(e.id);
      if (JSON.stringify(old) === JSON.stringify(e)) continue;
      const diff = [];
      for (const key2 of /* @__PURE__ */ new Set([...Object.keys(old?.sets ?? {}), ...Object.keys(e.sets)])) {
        const a = old?.sets[key2], b = e.sets[key2];
        if (a !== b) diff.push(key2 + "\u3000" + String(a ?? "\u672A\u5199\u5165") + " \u2192 " + String(b ?? "\u672A\u5199\u5165"));
      }
      if (old && old.at !== e.at) diff.push("\u53D1\u751F\u65F6\u95F4 T" + old.at + " \u2192 T" + e.at);
      if (old && JSON.stringify(old.messages) !== JSON.stringify(e.messages))
        diff.push("\u901A\u77E5\u5185\u5BB9\u6216\u9001\u8FBE\u6761\u4EF6\u53D8\u5316");
      const label3 = !old ? "\u65B0\u589E \xB7 " + status2[e.status] : old.status === e.status ? "\u5185\u5BB9\u53D8\u5316" : status2[old.status] + " \u2192 " + status2[e.status];
      changes.append(
        stack(
          bar(
            "T" + e.at + " \xB7 " + (e.fragment?.title ?? e.decision?.rule ?? e.id),
            pill(label3, e.status !== "success")
          ),
          ...diff.map(hint)
        )
      );
    }
    for (const old of events.values())
      changes.append(hint("\u4E0D\u518D\u53D1\u751F\u3000T" + old.at + " \xB7 " + (old.fragment?.title ?? old.id)));
    const missing = new Set(next.review.stale);
    if (missing.size) {
      results.append(el("p", "notice", missing.size + " \u6BB5\u5931\u53BB\u4F9D\u636E\uFF0C\u91CD\u65B0\u5173\u8054\u6210\u529F\u4E8B\u4EF6\u540E\u624D\u80FD\u91C7\u7EB3"));
      next.project.passages.forEach((v, i) => {
        if (missing.has(v.id))
          results.append(hint((v.chapter ?? "\u6B63\u6587") + " \xB7 \u7B2C " + (i + 1) + " \u6BB5"), el("p", "", v.text));
      });
    }
    for (const clue of next.review.promises)
      results.append(bar(clue.title, pill(clue.state, clue.state === "\u5F85\u590D\u6838")));
    if (changes.childElementCount) results.append(title("\u4E8B\u4EF6\u53D8\u5316"), el("div", "scroll", changes));
    else results.append(hint("\u6CA1\u6709\u4E8B\u4EF6\u53D8\u5316"));
    return results;
  }
  function trial(sim, apply) {
    const dlg = document.querySelector("dialog");
    const p = sim.project;
    const choices = p.actions.flatMap(
      (action2, index) => Object.entries(action2.sets ?? {}).flatMap(
        ([key2, value3]) => (p.domains[key2] ?? []).filter((next) => value3 !== next).map((next) => ({ action: action2, index, key: key2, value: value3, next }))
      )
    );
    if (!choices.length) throw Error("\u5148\u5728\u4E16\u754C\u8BBE\u5B9A\u4E2D\u7ED9\u4E00\u4E2A\u5C5E\u6027\u6DFB\u52A0\u591A\u4E2A\u53EF\u9009\u503C\uFF0C\u5E76\u7528\u4E8B\u4EF6\u6539\u53D8\u8FD9\u4E2A\u5C5E\u6027\u3002");
    const output = stack();
    function preview(n) {
      const { action: action2, index, key: key2, value: value3, next } = choices[n];
      const copy = structuredClone(p);
      const changed = copy.actions[index];
      changed.sets[key2] = next;
      const fragment2 = {
        track: action2.fragment?.track ?? "\u4E16\u754C",
        title: key2 + " \xB7 " + next,
        detail: "T" + action2.at + "\uFF0C" + key2 + "\u53D8\u4E3A\u300C" + next + "\u300D\u3002",
        relation: action2.fragment?.relation
      };
      changed.fragment = fragment2;
      const recipients = [];
      for (const m of changed.messages ?? []) {
        const direct = m.believes?.[key2] === value3;
        const same = action2.fragment && JSON.stringify(m.fragment) === JSON.stringify(action2.fragment);
        if (direct && m.believes) m.believes[key2] = next;
        if (same) m.fragment = fragment2;
        if (same || direct) recipients.push(m.to);
      }
      try {
        const result = evaluate(copy);
        output.replaceChildren(
          hint(
            "\u4FDD\u7559\u539F\u7A3F \xB7 \u63A8\u6F14\u81F3 T" + p.horizon + "\u3002\u5C06\u4EE5\u5C5E\u6027\u63CF\u8FF0\u66FF\u6362\u4E8B\u4EF6\u6587\u6848" + (recipients.length ? "\uFF0C\u540C\u6B65\u5339\u914D\u539F\u503C\u6216\u539F\u6587\u7684\u901A\u77E5\u7ED9 " + recipients.join("\u3001") : "") + "\u3002\u8BF7\u590D\u6838\u539F\u6709\u81EA\u5B9A\u4E49\u6D88\u606F\u3002"
          ),
          consequences(sim, result),
          bar(
            btn("\u653E\u5F03\u8BD5\u6F14", () => dlg.close()),
            btn(
              "\u5E94\u7528\u5230\u672C\u673A\u8349\u7A3F",
              () => {
                apply(result.project);
                dlg.close();
              },
              "primary"
            )
          )
        );
      } catch (e) {
        output.replaceChildren(
          el("p", "notice", String(e)),
          btn("\u653E\u5F03\u8BD5\u6F14", () => dlg.close())
        );
      }
    }
    const picker = select(
      choices.map(({ action: action2, key: key2, value: value3, next }, i) => [
        String(i),
        "T" + action2.at + " " + (action2.fragment?.title ?? action2.id) + " \xB7 " + key2 + " " + value3 + " \u2192 " + next
      ]),
      "0",
      (n) => preview(Number(n))
    );
    picker.setAttribute("aria-label", "\u8BD5\u6F14\u6761\u4EF6");
    dlg.replaceChildren(
      stack(title("\u8BD5\u6F14\u5176\u4ED6\u9009\u62E9"), hint("\u4EC5\u5728\u6B64\u5904\u9884\u6F14\uFF0C\u4E0D\u4F1A\u4FEE\u6539\u539F\u7A3F\u548C\u6B63\u53F2\u3002"), picker, output)
    );
    preview(0);
    dlg.showModal();
  }

  // src/knowledge/motion.ts
  function changesAt(view2, entries, time4, viewer) {
    const changes = [];
    if (viewer) {
      for (const entry of entries)
        if (entry.at === time4) changes.push({ kind: "delivery", entry, text: viewer + " \u6536\u5230 \xB7 " + entry.name });
      return changes;
    }
    const index = new Map(entries.map((v) => [v.event?.id, v]));
    const positions = /* @__PURE__ */ new Map();
    for (const entry of entries) {
      const e = entry.event;
      if (!e) continue;
      for (const m of e.messages) {
        if (e.at + (m.delay ?? 0) === time4)
          changes.push({
            kind: "delivery",
            entry,
            actor: m.to,
            text: m.to + " \xB7 " + m.via + " \xB7 " + entry.name
          });
      }
      if (e.status !== "success") continue;
      for (const [k, value3] of Object.entries(e.sets)) {
        if (!k.startsWith("\u4F4D\u7F6E/") || typeof value3 !== "string") continue;
        const actor = k.slice(3), prior = positions.get(actor);
        positions.set(actor, value3);
        if (prior && value3 !== prior && e.at === time4) {
          const leaving = value3 === "\u5728\u9014";
          changes.push({
            kind: leaving ? "departure" : "arrival",
            actor,
            site: leaving ? prior : value3,
            entry,
            text: actor + (leaving ? " \u79BB\u5F00 " + prior : " \u62B5\u8FBE " + value3)
          });
        }
      }
    }
    const p = view2.project;
    if (p.promises.length) {
      const firstHidden = p.passages.findIndex((v) => !index.has(v.event));
      const cut = firstHidden < 0 ? p.passages.length : firstHidden;
      const review = readWork({ ...p, id: p.world }, { ...view2, world: p.world, branch: p.branch }, cut);
      for (const c of review.promises) {
        const entry = index.get(c.anchors.at(-1));
        if (c.state === "\u53EF\u56DE\u6536" && entry)
          changes.unshift({ kind: "promise", entry, text: "\u4F0F\u7B14\u53EF\u56DE\u6536 \xB7 " + c.title });
      }
    }
    return changes;
  }

  // src/studio/playback.ts
  function stops(times, end) {
    return [.../* @__PURE__ */ new Set([0, ...times.filter((t) => t >= 0 && t <= end), end])].sort((a, b) => a - b);
  }
  function playback(range, getTimes, jump) {
    const controls = el("div", "dwPlayback");
    const key2 = (title2, text) => {
      const node = el("button", "", text);
      node.type = "button";
      node.title = title2;
      node.setAttribute("aria-label", title2);
      return node;
    };
    const prev = key2("\u4E0A\u4E00\u65F6\u523B", "\u2039"), next = key2("\u4E0B\u4E00\u65F6\u523B", "\u203A"), toggle = key2("\u64AD\u653E\u6F14\u8FDB", "\u25B6 \u64AD\u653E");
    const speed = select(
      [
        ["1500", "0.5\xD7"],
        ["750", "1\xD7"],
        ["375", "2\xD7"]
      ],
      "750"
    );
    speed.setAttribute("aria-label", "\u56DE\u653E\u901F\u5EA6");
    controls.append(prev, toggle, next, speed);
    let timer;
    const end = Number(range.max);
    let timeline = [];
    function sync() {
      prev.disabled = range.valueAsNumber <= 0;
      next.disabled = range.valueAsNumber >= end;
      toggle.disabled = !end;
      const running = timer !== void 0;
      toggle.textContent = running ? "\u2161 \u6682\u505C" : "\u25B6 \u64AD\u653E";
      toggle.title = running ? "\u6682\u505C\u6F14\u8FDB" : "\u64AD\u653E\u6F14\u8FDB";
      toggle.setAttribute("aria-label", toggle.title);
      toggle.setAttribute("aria-pressed", String(running));
    }
    function pause() {
      window.clearTimeout(timer);
      timer = void 0;
      sync();
    }
    function seek(t) {
      range.value = String(t);
      jump(t);
      if (t === end) pause();
      else sync();
    }
    function schedule2() {
      timer = window.setTimeout(() => {
        if (!range.isConnected || document.hidden) {
          pause();
          return;
        }
        const t = timeline.find((t2) => t2 > range.valueAsNumber);
        if (t === void 0) {
          pause();
          return;
        }
        seek(t);
        if (timer !== void 0) schedule2();
      }, Number(speed.value));
      sync();
    }
    toggle.onclick = () => {
      if (timer !== void 0) {
        pause();
        return;
      }
      timeline = stops(getTimes(), end);
      if (range.valueAsNumber >= end) seek(0);
      schedule2();
    };
    prev.onclick = () => {
      pause();
      seek(
        stops(getTimes(), end).reverse().find((t) => t < range.valueAsNumber) ?? 0
      );
    };
    next.onclick = () => {
      pause();
      seek(stops(getTimes(), end).find((t) => t > range.valueAsNumber) ?? end);
    };
    speed.onchange = () => {
      if (timer !== void 0) {
        pause();
        schedule2();
      }
    };
    sync();
    return { controls, pause };
  }

  // src/studio/orbits.ts
  function orbit(angle, r, y) {
    return { x: r * Math.cos(angle), y, z: r * Math.sin(angle) };
  }
  function projector(yaw, pitch, radius) {
    const c = Math.cos(yaw), s = Math.sin(yaw), u = Math.cos(pitch), v = Math.sin(pitch);
    return ({ x, y, z }) => {
      const along = z * c + x * s;
      const depth = along * u - y * v;
      const scale = 4 / (4 - depth);
      return { x: (x * c - z * s) * radius * scale, y: (y * u + along * v) * radius * scale, depth, scale };
    };
  }
  function constellation(entries, graph, selected) {
    const tracks = /* @__PURE__ */ new Map();
    const stars = [];
    const events = /* @__PURE__ */ new Map(), ids = /* @__PURE__ */ new Map();
    const people = /* @__PURE__ */ new Map(), sites = /* @__PURE__ */ new Map();
    const arcs = [];
    const step = 2.399963229728653;
    const used = /* @__PURE__ */ new Map();
    for (const entry of entries) {
      if (!tracks.has(entry.track)) tracks.set(entry.track, tracks.size);
      const band = tracks.get(entry.track) % 6;
      const i = used.get(band) ?? 0;
      used.set(band, i + 1);
      const shell = bands[band];
      const star = {
        target: { kind: "event", entry },
        title: entry.name,
        band,
        point: orbit(0.42 + band * 1.97 + i * step, shell.r, shell.y)
      };
      stars.push(star);
      events.set(entry, star);
      if (entry.event) ids.set(entry.event.id, star);
    }
    for (const [kind, refs, dest] of [
      ["person", graph.people, people],
      ["place", graph.sites, sites]
    ]) {
      for (const name4 of refs.keys()) {
        const band = kind === "person" ? 6 : 7;
        const { r, y } = bands[band];
        const star = {
          target: { kind, name: name4 },
          title: name4,
          band,
          point: orbit(step * dest.size + (band === 6 ? -0.32 : 0.85), r, y)
        };
        stars.push(star);
        dest.set(name4, star);
      }
    }
    const active2 = selected.kind === "event" ? events.get(selected.entry) : selected.kind === "person" ? people.get(selected.name) : sites.get(selected.name);
    function link(from, to, kind) {
      if (from && to && from !== to) arcs.push({ from, to, kind });
    }
    for (const [entry, star] of events) {
      for (const id2 of entry.event?.causes ?? []) link(ids.get(id2), star, "cause");
      for (const id2 of entry.event?.informedBy ?? []) link(ids.get(id2), star, "message");
      if (entry.relation) link(people.get(entry.relation[0]), people.get(entry.relation[1]), "relation");
    }
    for (const [name4, refs] of graph.people)
      for (const e of refs) link(people.get(name4), events.get(e), "person");
    for (const [name4, site] of graph.here) link(people.get(name4), sites.get(site), "place");
    const adjacent = arcs.filter((a) => a.from === active2 || a.to === active2);
    const visible = /* @__PURE__ */ new Set();
    if (active2) visible.add(active2);
    for (const a of adjacent.slice(-32)) {
      visible.add(a.from);
      visible.add(a.to);
    }
    for (const list3 of [people, sites]) for (const s of [...list3.values()].slice(-12)) visible.add(s);
    for (let i = stars.length - 1; i >= 0 && visible.size < 96; i--) visible.add(stars[i]);
    const links = arcs.filter((a) => visible.has(a.from) && visible.has(a.to));
    return {
      active: active2,
      stars: [...visible],
      total: stars.length,
      arcs: [
        .../* @__PURE__ */ new Set([
          ...links.slice(-160),
          ...adjacent.filter((a) => visible.has(a.from) && visible.has(a.to)).slice(-32)
        ])
      ],
      tracks
    };
  }
  var bands = [
    { r: 0.79, y: 0.02 },
    { r: 0.97, y: -0.09 },
    { r: 0.57, y: 0.14 },
    { r: 0.72, y: -0.22 },
    { r: 0.92, y: 0.18 },
    { r: 0.51, y: -0.04 },
    { r: 0.63, y: -0.36 },
    { r: 0.79, y: 0.37 }
  ];

  // src/studio/starfield.ts
  var tau = Math.PI * 2;
  var caption = (s) => s.target.kind === "event" ? "T" + s.target.entry.at + " \xB7 " + s.title : s.title;
  var fallback = ["#86c7de", "#f5a370", "#8adac6", "#c3b7fc", "#dbc38c", "#89acee", "#67edd8", "#ffca76"];
  function paint(canvas, sky, lens, hover, motion, t = 1) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const { yaw = 0, pitch = 0.44, scale = 1 } = lens;
    const radius = Math.min(w * 0.395, h * 0.72) * scale;
    const project2 = projector(yaw, pitch, radius);
    const cx = w * 0.5, cy = h * 0.48;
    const style = getComputedStyle(canvas);
    const tone = (name4, original2) => style.getPropertyValue("--" + name4).trim() || original2;
    const colors = ["blue", "accent", "mark", "org", "gold", "rose", "mark", "gold"].map(
      (key2, i) => tone(key2, fallback[i])
    );
    const hot = tone("light", "#ff955e");
    const lineColor = tone("particle", "#98c2d5");
    const glowColor = tone("mark", "#6eabb9");
    const field3 = tone("plot", "#143648");
    const active2 = hover ?? sky.active;
    const positions = new Map(sky.stars.map((n) => [n, project2(n.point)]));
    ctx.translate(cx, cy);
    function line(points, ink, weight = 1) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = weight;
      ctx.beginPath();
      for (const point of points) {
        const p = project2(point);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    function arc(r, y, ink, start2 = 0, len = tau, weight = 0.85) {
      const n = Math.ceil(len * 18);
      line(
        Array.from({ length: n + 1 }, (_, j) => orbit(start2 + j * len / n, r, y)),
        ink,
        weight
      );
    }
    function dot(x, y, r, ink) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fillStyle = ink;
      ctx.fill();
    }
    for (let i = -14; i <= 14; i++) {
      const v = i / 9;
      const color = i === 0 ? lineColor + "36" : lineColor + "0e";
      line(
        [
          { x: v, y: 0.42, z: -1.6 },
          { x: v, y: 0.42, z: 1.6 }
        ],
        color
      );
      line(
        [
          { x: -1.6, y: 0.42, z: v },
          { x: 1.6, y: 0.42, z: v }
        ],
        color
      );
    }
    for (let i = 0; i < 144; i++) {
      const a = tau * i / 144;
      line([orbit(a, 1.05, 0), orbit(a, i % 12 === 0 ? 1.105 : 1.067, 0)], i % 12 ? lineColor + "60" : hot, 1);
    }
    for (let i = 0; i < 4; i++) arc(1.023, 0, lineColor + "66", i * tau / 4, 1.46, 1.5);
    for (const i of new Set(sky.stars.map((n) => n.band))) {
      const { r, y } = bands[i];
      arc(r, y, colors[i] + (i === active2?.band ? "ab" : "52"));
    }
    const core = 0.25 * radius;
    const glow = ctx.createRadialGradient(-core * 0.28, -core * 0.34, 0, 0, 0, core * 1.65);
    glow.addColorStop(0, glowColor + "80");
    glow.addColorStop(0.52, field3 + "de");
    glow.addColorStop(0.61, glowColor + "55");
    glow.addColorStop(1, field3 + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(-2 * core, -2 * core, 4 * core, 4 * core);
    for (let i = -6; i <= 6; i++) {
      const a = i * Math.PI / 14;
      arc(0.25 * Math.cos(a), 0.25 * Math.sin(a), lineColor + "4d", 0, tau, 0.65);
      line(
        Array.from(
          { length: 57 },
          (_, j) => orbit(a, 0.25 * Math.cos(tau * j / 56), 0.25 * Math.sin(tau * j / 56))
        ),
        lineColor + "4f",
        0.65
      );
    }
    for (let i = 1; i <= 800; i++) {
      const v = 1 - i / 400;
      const p = project2(orbit(i * 2.39996, 0.251 * Math.sqrt(1 - v * v), 0.251 * v));
      if (p.depth > 0) dot(p.x, p.y, 0.65, lineColor + "bb");
    }
    arc(0.3, 0, hot, 0, tau, 1.1);
    for (const edge of sky.arcs) {
      const a = positions.get(edge.from), b = positions.get(edge.to);
      const selected = edge.from === active2 || edge.to === active2;
      ctx.strokeStyle = selected ? hot : edge.kind === "relation" ? glowColor + "a0" : lineColor + "59";
      ctx.lineWidth = selected ? 1.65 : 0.85;
      ctx.setLineDash(edge.kind === "message" || edge.kind === "person" ? [4, 4] : []);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) * 0.53, (a.y + b.y) * 0.5 - radius * 0.075, b.x, b.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    if (motion) {
      const eventNodes = /* @__PURE__ */ new Map(), persons = /* @__PURE__ */ new Map(), places = /* @__PURE__ */ new Map();
      for (const n of sky.stars) {
        if (n.target.kind === "event") {
          eventNodes.set(n.target.entry, n);
          if (n.target.entry.at === motion.time) {
            const p = positions.get(n);
            ctx.strokeStyle = hot;
            ctx.lineWidth = 1;
            ctx.globalAlpha = 0.9 - 0.55 * t;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 8 + t * 13, 0, tau);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        } else (n.target.kind === "person" ? persons : places).set(n.title, n);
      }
      for (const c of motion.changes) {
        const origin = eventNodes.get(c.entry);
        if (c.kind === "promise" && origin) {
          const p = positions.get(origin);
          ctx.strokeStyle = colors[4];
          ctx.lineWidth = 2;
          ctx.strokeRect(p.x - 10, p.y - 10, 20, 20);
          continue;
        }
        const actor = c.actor && persons.get(c.actor), site = c.site && places.get(c.site);
        const start2 = c.kind === "delivery" ? origin : c.kind === "departure" ? site : actor;
        const end = c.kind === "arrival" ? site : actor;
        if (!start2 || !end) continue;
        const a = positions.get(start2), b = positions.get(end);
        const ink = c.kind === "delivery" ? colors[6] : colors[7];
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 42, b.x, b.y);
        ctx.stroke();
        const u = t * t * (3 - 2 * t);
        const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u - 84 * u * (1 - u);
        dot(x, y, 8, ink + "48");
        dot(x, y, 4, ink);
      }
    }
    const order2 = [...sky.stars].sort((a, b) => positions.get(a).depth - positions.get(b).depth);
    for (const n of order2) {
      const { x, y, scale: scale2 } = positions.get(n);
      const ink = n === active2 ? hot : colors[n.band];
      ctx.save();
      ctx.translate(x, y);
      ctx.shadowBlur = n === active2 ? 15 : 8;
      ctx.shadowColor = ink;
      if (n === active2) {
        ctx.strokeStyle = hot;
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 13, i * 1.57 + 0.2, i * 1.57 + 1.25);
          ctx.stroke();
        }
      }
      const r = (n === active2 ? 6 : 4.2) * scale2;
      if (n.target.kind === "person") dot(0, 0, r + 1, ink);
      else {
        if (n.target.kind === "event") ctx.rotate(Math.PI / 4);
        ctx.fillStyle = ink;
        ctx.fillRect(-r, -r, 2 * r, 2 * r);
      }
      dot(0, 0, 1.6, field3);
      ctx.restore();
    }
    return { positions, cx, cy, w, h, hot, active: active2, colors };
  }
  function starfield(entries, graph, lens, visit, motion) {
    const root = el("div", "dwSky");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const points = el("div", "dwSkyPoints");
    const legend = el(
      "div",
      "dwLegend",
      el("span", "", "\u25C6 \u4E8B\u4EF6"),
      el("span", "", "\u25CF \u4EBA\u7269"),
      el("span", "", "\u25A0 \u5730\u70B9")
    );
    const bearing = el("div", "dwBearing");
    const stats = hint("");
    const footer = bar(stats, hint("\u62D6\u52A8\u65CB\u8F6C \xB7 \u70B9\u51FB\u8FFD\u6EAF"));
    root.append(canvas, points, legend, bearing);
    let sky;
    let hover;
    const buttons = /* @__PURE__ */ new Map();
    let frame = 0, start2 = 0;
    function redraw() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function render() {
      frame = 0;
      if (!root.isConnected || root.hidden || !sky || !root.clientWidth) return;
      const t = motion ? Math.min(1, (performance.now() - start2) / 570) : 1;
      if (t < 1) redraw();
      const { positions, cx, cy, w, h, hot, active: active2, colors } = paint(canvas, sky, lens, hover, motion, t);
      bearing.textContent = "AZ " + Math.round((360 + (lens.yaw ?? 0) * 180 / Math.PI % 360) % 360) + "\xB0  /  EL " + Math.round((lens.pitch ?? 0.44) * 180 / Math.PI) + "\xB0";
      const boxes = [
        { x: 0, y: 0, w: 190, h: 30 },
        { x: w - 150, y: 0, w: 150, h: 30 }
      ];
      const labels3 = [...sky.stars].sort(
        (a, b) => Number(b === active2) - Number(a === active2) || b.band - a.band || positions.get(b).depth - positions.get(a).depth
      );
      for (const n of labels3) {
        const b = buttons.get(n), p = positions.get(n);
        const x = cx + p.x, y = cy + p.y;
        b.style.left = x + "px";
        b.style.top = y + "px";
        b.style.zIndex = String(n === active2 ? 100 : 30 + Math.round(p.depth * 15));
        b.style.color = n === active2 ? hot : colors[n.band];
        const tag = b.firstElementChild;
        tag.hidden = true;
        const width = Math.min(
          w * 0.4,
          138,
          Array.from(caption(n)).reduce((v, ch) => v + (ch.charCodeAt(0) < 128 ? 7.5 : 13), 14)
        );
        if (n !== active2 && boxes.length >= (w < 460 ? 7 : 14)) continue;
        const dx = x < cx ? -1 : 1;
        for (const [sx, sy] of [
          [dx, -1],
          [dx, 1],
          [-dx, -1],
          [-dx, 1]
        ]) {
          const left = x + (sx < 0 ? -width - 9 : 9), top = y + (sy < 0 ? -26 : 5);
          if (left < 3 || top < 4 || left + width > w - 3 || top + 23 > h - 2) continue;
          if (boxes.some(
            (r) => left + width + 2 > r.x && left < r.x + r.w + 2 && top + 25 > r.y && top < r.y + r.h + 3
          ))
            continue;
          if (labels3.some((m) => {
            const q = positions.get(m);
            return m !== n && cx + q.x > left - 6 && cx + q.x < left + width + 6 && cy + q.y > top - 5 && cy + q.y < top + 27;
          }))
            continue;
          tag.hidden = false;
          tag.style.width = width + "px";
          tag.style.left = 12 + left - x + "px";
          tag.style.top = 12 + top - y + "px";
          boxes.push({ x: left, y: top, w: width, h: 22 });
          break;
        }
      }
    }
    function show(selected) {
      if (!sky) start2 = matchMedia("(prefers-reduced-motion: reduce)").matches ? -1e3 : performance.now();
      sky = constellation(entries, graph, selected);
      points.replaceChildren();
      buttons.clear();
      hover = void 0;
      stats.textContent = sky.tracks.size + " \u6761\u6545\u4E8B\u7EBF \xB7 " + sky.stars.length + (sky.total > sky.stars.length ? " / " + sky.total : "") + " \u4E2A\u8282\u70B9";
      for (const n of sky.stars) {
        const b = btn("", () => visit(n.target), "dwStar");
        b.setAttribute(
          "aria-label",
          "\u8FFD\u6EAF" + (n.target.kind === "person" ? "\u4EBA\u7269" : n.target.kind === "place" ? "\u5730\u70B9" : "\u4E8B\u4EF6") + " \xB7 " + caption(n)
        );
        b.title = caption(n);
        b.append(el("span", "", caption(n)));
        b.onfocus = b.onpointerenter = () => {
          hover = n;
          redraw();
        };
        b.onblur = b.onpointerleave = () => {
          hover = void 0;
          redraw();
        };
        buttons.set(n, b);
        points.append(b);
      }
      redraw();
    }
    const observer = new ResizeObserver(redraw);
    observer.observe(root);
    const theme = new MutationObserver(redraw);
    function attach() {
      const surface = root.closest(".dwTerminal");
      if (surface) theme.observe(surface, { attributes: true, attributeFilter: ["data-mode"] });
    }
    requestAnimationFrame(attach);
    return {
      root,
      footer,
      show,
      redraw,
      dispose: () => {
        observer.disconnect();
        theme.disconnect();
        cancelAnimationFrame(frame);
      }
    };
  }

  // src/knowledge/neighborhood.ts
  function neighborhood(entries) {
    const people = /* @__PURE__ */ new Map();
    const sites = /* @__PURE__ */ new Map();
    const here = /* @__PURE__ */ new Map();
    const occupants = /* @__PURE__ */ new Map();
    const locations = /* @__PURE__ */ new Map();
    const byId2 = /* @__PURE__ */ new Map();
    const outgoing = /* @__PURE__ */ new Map();
    const names = (v) => new Set([v.event?.actor, ...v.relation?.slice(0, 2) ?? []].filter((s) => !!s));
    function include(index, key2, entry) {
      if (!index.has(key2)) index.set(key2, /* @__PURE__ */ new Set());
      index.get(key2).add(entry);
    }
    const lastReport = /* @__PURE__ */ new Map();
    for (const v of entries) {
      const e = v.event;
      if (e) {
        byId2.set(e.id, v);
        for (const id2 of [...e.causes, ...e.informedBy]) {
          if (!outgoing.has(id2)) outgoing.set(id2, /* @__PURE__ */ new Map());
          outgoing.get(id2).set(v, e.informedBy.includes(id2) ? "\u77E5\u60C5\u884C\u52A8" : "\u76F4\u63A5\u5F71\u54CD");
        }
      }
      for (const n of names(v)) include(people, n, v);
      for (const n of v.recipients ?? []) include(people, n, v);
      const changes = /* @__PURE__ */ new Map();
      const facts2 = e ? e.status === "success" ? e.sets : {} : v.positions ?? {};
      for (const [key2, value3] of Object.entries(facts2)) {
        if (!key2.startsWith("\u4F4D\u7F6E/") || typeof value3 !== "string") continue;
        const actor = key2.slice(3);
        if (!actor) continue;
        include(people, actor, v);
        changes.set(actor, value3);
        const prev = here.get(actor);
        if (prev && prev !== "\u5728\u9014") {
          include(sites, prev, v);
          occupants.get(prev)?.delete(actor);
        }
        if (!e && lastReport.get(actor) === v.at && here.get(actor) !== value3) {
          here.delete(actor);
          if (value3 !== "\u5728\u9014") include(sites, value3, v);
          continue;
        }
        lastReport.set(actor, v.at);
        here.set(actor, value3);
        if (value3 !== "\u5728\u9014") {
          include(sites, value3, v);
          if (!occupants.has(value3)) occupants.set(value3, /* @__PURE__ */ new Set());
          occupants.get(value3).add(actor);
        }
      }
      locations.set(v, changes);
    }
    function explore(target) {
      const links = [];
      const event = (entry, caption2, side) => links.push({ target: { kind: "event", entry }, caption: caption2, side });
      const person = (name4, caption2, side) => links.push({ target: { kind: "person", name: name4 }, caption: caption2, side });
      const place2 = (name4, caption2) => links.push({ target: { kind: "place", name: name4 }, caption: caption2, side: 1 });
      if (target.kind === "event") {
        const v = target.entry, e = v.event;
        const prev = /* @__PURE__ */ new Set([...e?.causes ?? [], ...e?.informedBy ?? []]);
        for (const id2 of prev) {
          const source = byId2.get(id2);
          if (source) event(source, e?.informedBy.includes(id2) ? "\u6D88\u606F\u6765\u6E90" : "\u524D\u56E0", 0);
        }
        if (e) for (const [item, caption2] of outgoing.get(e.id) ?? []) event(item, caption2, 1);
        const changes = locations.get(v);
        for (const name4 of /* @__PURE__ */ new Set([...names(v), ...changes.keys()])) {
          person(name4, name4 === e?.actor ? "\u884C\u52A8\u8005" : v.relation?.[2] ?? "\u4EBA\u7269", 0);
        }
        for (const who of v.recipients ?? []) if (!names(v).has(who)) person(who, "\u5DF2\u6536\u4FE1", 1);
        for (const [actor, site] of changes) if (site !== "\u5728\u9014") place2(site, actor + " \xB7 \u4F4D\u7F6E");
        const index = entries.indexOf(v);
        for (const side of [0, 1]) {
          if (links.some((l) => l.side === side)) continue;
          const step = side === 0 ? -1 : 1;
          const neighbor = entries[index + step];
          if (neighbor) event(neighbor, side === 0 ? "\u4E0A\u4E00\u8BB0\u5F55" : "\u4E0B\u4E00\u8BB0\u5F55", side);
        }
      } else if (target.kind === "person") {
        const name4 = target.name;
        const site = here.get(name4);
        if (site && site !== "\u5728\u9014") place2(site, "\u5F53\u524D\u4F4D\u7F6E");
        const seen2 = /* @__PURE__ */ new Set();
        for (const v of [...people.get(name4) ?? []].reverse()) {
          event(v, v.track, 0);
          if (!v.relation) continue;
          const [a, b, label3] = v.relation;
          if (a !== name4 && b !== name4) continue;
          const other = a === name4 ? b : a;
          if (!seen2.has(other) && other !== name4) person(other, a === name4 ? "\u2192 " + label3 : label3 + " \u2190", 1);
          seen2.add(other);
        }
      } else {
        for (const v of [...sites.get(target.name) ?? []].reverse()) event(v, "\u4F4D\u7F6E\u8BB0\u5F55", 0);
        for (const actor of occupants.get(target.name) ?? []) person(actor, "\u5F53\u524D\u5728\u573A", 1);
      }
      return links;
    }
    return { people, sites, here, explore };
  }

  // src/studio/field.ts
  var label2 = (t) => t.kind === "event" ? t.entry.name : t.name;
  var type = (t) => t.kind === "event" ? "\u4E8B\u4EF6" : t.kind === "person" ? "\u4EBA\u7269" : "\u5730\u70B9";
  var button = (text, aria, run) => {
    const b = btn(text, run);
    b.setAttribute("aria-label", aria);
    b.title = aria;
    return b;
  };
  function field2(entries, camera, locate, profile2, pin, motion) {
    const graph = neighborhood(entries);
    const root = el("div", "dwField");
    const stage = el("div", "dwViewport");
    stage.tabIndex = 0;
    stage.setAttribute("aria-label", "\u4E16\u754C\u5173\u8054\u753B\u5E03");
    const plane = el("div", "dwPlane");
    const ring = el("div", "dwDial");
    const tools = row();
    const controls = bar(el("strong", "", "\u4E16\u754C\u89C2\u6D4B"), tools);
    const footer = bar();
    const subject = stack();
    const tray = el("div", "dwOrbitDock");
    const center = el("div", "dwHub");
    center.tabIndex = -1;
    plane.append(ring);
    stage.append(plane);
    root.append(controls, stage, footer);
    let current2;
    let anchor2;
    let page = 0;
    const history2 = [];
    let x = 0, y = 0;
    let zoom = camera.zoom ?? 1;
    const lens = camera.lens ??= {};
    const sky = starfield(
      entries,
      graph,
      lens,
      (t) => {
        camera.sky = false;
        visit(t);
      },
      motion
    );
    const mode = button("", "\u5207\u6362\u661F\u56FE\u4E0E\u5C40\u90E8\u5173\u8054", () => {
      camera.sky = !camera.sky;
      if (current2) draw2(current2, page);
    });
    controls.insertBefore(mode, tools);
    stage.append(sky.root);
    root.append(sky.footer);
    function rotate(dx, dy) {
      lens.yaw = (lens.yaw ?? 0) + dx;
      lens.pitch = Math.max(-1.3, Math.min(1.3, (lens.pitch ?? 0.44) + dy));
      sky.redraw();
    }
    const scale = button("100%", "\u91CD\u7F6E\u89C6\u91CE", () => {
      if (camera.sky) {
        lens.yaw = 0;
        lens.pitch = 0.44;
        lens.scale = 1;
        transform();
        return;
      }
      zoom = 1;
      x = y = 0;
      transform();
    });
    function transform() {
      if (camera.sky) {
        scale.textContent = Math.round((lens.scale ?? 1) * 100) + "%";
        sky.redraw();
        return;
      }
      const w = stage.clientWidth || 600, h = stage.clientHeight || 290;
      x = Math.max(-w * zoom * 0.45, Math.min(w * zoom * 0.45, x));
      y = Math.max(-h * zoom * 0.43, Math.min(h * zoom * 0.43, y));
      plane.style.transform = "translate(" + x + "px," + y + "px) scale(" + zoom + ")";
      scale.textContent = Math.round(zoom * 100) + "%";
      camera.zoom = zoom;
    }
    function change(d) {
      if (camera.sky) {
        lens.scale = Math.max(0.55, Math.min(2, (lens.scale ?? 1) + d));
        transform();
        return;
      }
      zoom = Math.max(0.65, Math.min(1.75, zoom + d));
      transform();
    }
    let drag;
    stage.onpointerdown = (e) => {
      if (e.button || e.target.closest("button")) return;
      drag = { id: e.pointerId, x: e.clientX - (camera.sky ? 0 : x), y: e.clientY - (camera.sky ? 0 : y) };
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      if (camera.sky) {
        rotate((e.clientX - drag.x) * 9e-3, (e.clientY - drag.y) * 8e-3);
        drag.x = e.clientX;
        drag.y = e.clientY;
        return;
      }
      x = e.clientX - drag.x;
      y = e.clientY - drag.y;
      transform();
    };
    stage.onlostpointercapture = () => {
      drag = void 0;
    };
    stage.onkeydown = (e) => {
      if (e.target !== stage) return;
      if (camera.sky && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        rotate(
          e.key === "ArrowLeft" ? -0.18 : e.key === "ArrowRight" ? 0.18 : 0,
          e.key === "ArrowUp" ? -0.12 : e.key === "ArrowDown" ? 0.12 : 0
        );
        e.preventDefault();
        return;
      }
      if (e.key === "ArrowLeft") x += 28;
      else if (e.key === "ArrowRight") x -= 28;
      else if (e.key === "ArrowUp") y += 28;
      else if (e.key === "ArrowDown") y -= 28;
      else if (e.key === "+") change(0.15);
      else if (e.key === "-") change(-0.15);
      else if (e.key === "0") scale.click();
      else return;
      transform();
      e.preventDefault();
    };
    const options = [
      ...Array.from(graph.people.keys(), (name4) => ({ kind: "person", name: name4 })),
      ...Array.from(graph.sites.keys(), (name4) => ({ kind: "place", name: name4 }))
    ];
    const picker = select(
      [["", "\u6240\u9009\u4E8B\u4EF6"], ...options.map((n, i) => [String(i), type(n) + " \xB7 " + label2(n)])],
      "",
      (v) => {
        if (v === "") {
          if (anchor2) visit({ kind: "event", entry: anchor2 });
        } else visit(options[Number(v)]);
      }
    );
    picker.setAttribute("aria-label", "\u805A\u7126\u4EBA\u7269\u6216\u5730\u70B9");
    const back = button("\u21B6", "\u8FD4\u56DE\u4E0A\u4E00\u8282\u70B9", () => {
      const t = history2.pop();
      if (t) visit(t, false);
    });
    tools.append(back);
    if (options.length) tools.append(picker);
    tools.append(
      button("\u2212", "\u7F29\u5C0F\u753B\u5E03", () => change(-0.15)),
      scale,
      button("+", "\u653E\u5927\u753B\u5E03", () => change(0.15))
    );
    function visit(t, push = true) {
      camera.sky = false;
      if (push && current2) {
        history2.push(current2);
        if (history2.length > 30) history2.shift();
      }
      if (t.kind === "event") locate(t.entry);
      else draw2(t);
      center.focus({ preventScroll: true });
    }
    function draw2(t, next = 0) {
      current2 = t;
      const global = !!camera.sky;
      mode.textContent = global ? "\u5C40\u90E8\u5173\u8054" : "\u4E09\u7EF4\u661F\u56FE";
      mode.setAttribute("aria-pressed", String(global));
      plane.hidden = footer.hidden = global;
      sky.root.hidden = sky.footer.hidden = !global;
      if (global) sky.show(t);
      camera.subject = t.kind === "event" ? void 0 : t;
      page = next;
      back.disabled = !history2.length;
      picker.value = String(options.findIndex((o) => o.kind === t.kind && label2(o) === label2(t))).replace(
        /^-1$/,
        ""
      );
      x = y = 0;
      transform();
      const links = graph.explore(t);
      const columns = [links.filter((l) => l.side === 0), links.filter((l) => l.side === 1)];
      const pages = Math.max(1, ...columns.map((l) => Math.ceil(l.length / 4)));
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 1000 300");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      plane.replaceChildren(ring, svg, center);
      const meta = t.kind === "event" ? "T" + t.entry.at + " / " + t.entry.track : t.kind === "person" ? graph.here.get(t.name) ?? "\u4EBA\u7269" : "\u5730\u70B9";
      center.replaceChildren(el("small", "", meta), el("b", "", label2(t)));
      center.title = label2(t);
      center.setAttribute("aria-live", "polite");
      const counts = columns.map((l) => l.slice(page * 4, page * 4 + 4));
      counts.forEach(
        (items, i) => items.forEach(({ target, caption: caption2 }, j) => {
          const py = 150 + (j - (items.length - 1) / 2) * 68;
          const edge = document.createElementNS(svg.namespaceURI, "path");
          edge.setAttribute(
            "d",
            i ? "M 500 150 C 635 150 620 " + py + " 760 " + py : "M 500 150 C 365 150 380 " + py + " 240 " + py
          );
          edge.setAttribute("vector-effect", "non-scaling-stroke");
          edge.setAttribute("class", target.kind);
          svg.append(edge);
          const text = caption2 + " \xB7 " + (target.kind === "event" ? "T" + target.entry.at : type(target));
          const node = button("", text + " \xB7 " + label2(target), () => visit(target));
          node.className = "dwSatellite " + target.kind;
          node.style.top = py / 3 + "%";
          node.style.left = i ? "83%" : "17%";
          node.append(el("small", "", text), el("b", "", label2(target)));
          plane.append(node);
        })
      );
      subject.replaceChildren();
      tray.hidden = t.kind === "event";
      if (t.kind !== "event") {
        subject.append(hint(type(t)), title(t.name));
        if (t.kind === "person") {
          const site = graph.here.get(t.name);
          if (site) subject.append(hint("\u5F53\u524D\u72B6\u6001 \xB7 " + site));
          if (profile2) subject.append(btn("\u67E5\u770B" + t.name + "\u7684\u8D44\u6599", () => profile2(t.name)));
        }
        const refs = t.kind === "person" ? graph.people.get(t.name) : graph.sites.get(t.name);
        subject.append(hint("\u8FD1\u671F\u8BB0\u5F55"));
        for (const v of [...refs ?? []].reverse().slice(0, 5))
          subject.append(btn("T" + v.at + " \xB7 " + v.name, () => visit({ kind: "event", entry: v })));
      }
      const summary = links.length + " \u9879\u5173\u8054";
      footer.replaceChildren(hint(summary), hint("\u62D6\u52A8\u753B\u5E03 \xB7 \u70B9\u51FB\u8282\u70B9\u8FFD\u6EAF"));
      if (pages > 1) {
        const prev = button("\u2039", "\u4E0A\u4E00\u7EC4\u5173\u8054", () => draw2(t, page - 1));
        const after = button("\u203A", "\u4E0B\u4E00\u7EC4\u5173\u8054", () => draw2(t, page + 1));
        prev.disabled = !page;
        after.disabled = page + 1 === pages;
        footer.replaceChildren(hint(summary), row(prev, page + 1 + " / " + pages, after));
      }
    }
    function show(v, restore = false) {
      anchor2 = v;
      const saved = camera.subject;
      if (restore && saved && options.some((o) => o.kind === saved.kind && label2(o) === saved.name)) draw2(saved);
      else draw2({ kind: "event", entry: v });
    }
    if (pin) {
      const action2 = btn("\u6307\u5B9A\u7ED9 Agent", () => current2 && pin(current2), "dwAssign");
      controls.append(action2);
    }
    if (motion?.changes.length) {
      const strip = el("div", "dwChanges");
      strip.setAttribute("aria-label", "\u672C\u523B\u52A8\u5411\u4E0E\u4F0F\u7B14");
      strip.append(el("small", "", "T" + motion.time));
      for (const c of motion.changes) {
        const b = btn(c.text, () => visit({ kind: "event", entry: c.entry }), c.kind);
        b.title = c.text + " \xB7 \u67E5\u770B\u4F9D\u636E";
        strip.append(b);
      }
      root.append(strip);
    }
    tray.append(subject);
    return { root, show, tray, dispose: sky.dispose };
  }

  // src/knowledge/selection.ts
  function visibleEntries(view2, time4, viewer) {
    const log = { ...view2, world: view2.project.world, branch: view2.project.branch };
    return viewer ? observe(log, viewer, time4).map((o) => ({
      at: o.at,
      name: o.fragment?.title ?? o.via,
      track: o.fragment?.track ?? "\u6D88\u606F",
      text: [o.memory?.note, o.fragment?.detail].filter(Boolean).join(" \xB7 ") || JSON.stringify(o.beliefs),
      positions: o.beliefs,
      relation: o.fragment?.relation
    })) : view2.events.filter((e) => e.at <= time4).map((e) => ({
      at: e.at,
      name: e.fragment?.title ?? e.decision?.rule ?? e.id,
      track: e.fragment?.track ?? e.goal ?? e.actor ?? "\u4E16\u754C",
      text: e.fragment?.detail ?? "",
      relation: e.fragment?.relation,
      recipients: [...new Set(e.messages.filter((m) => e.at + (m.delay ?? 0) <= time4).map((m) => m.to))],
      event: e
    }));
  }

  // src/studio/atlas.ts
  function revealMoment(button2) {
    const clip = button2.closest(".scroll");
    const label3 = button2.closest("tr")?.firstElementChild;
    if (!clip || !label3) return;
    const start2 = label3.getBoundingClientRect().right + 4;
    const end = clip.getBoundingClientRect().left + clip.clientLeft + clip.clientWidth - 4;
    const rect = button2.getBoundingClientRect();
    if (rect.left < start2 || rect.width > end - start2) clip.scrollLeft += rect.left - start2;
    else if (rect.right > end) clip.scrollLeft += rect.right - end;
  }
  function network2(people, entries, focus, choose) {
    const wrap = stack();
    const all = entries.filter((e) => e.relation && (!focus || e.relation.slice(0, 2).includes(focus)));
    const neighbors = new Set(all.flatMap((e) => e.relation.slice(0, 2)));
    const group2 = focus ? [focus, ...people.filter((n) => neighbors.has(n) && n !== focus)] : people;
    const names = group2.slice(0, 12);
    const pairs2 = /* @__PURE__ */ new Map();
    for (const e of all) {
      const [source, target] = e.relation;
      if (!names.includes(source) || !names.includes(target) || source === target) continue;
      const key2 = JSON.stringify([source, target]);
      if (!pairs2.has(key2)) pairs2.set(key2, []);
      pairs2.get(key2).push(e);
    }
    wrap.append(
      hint(
        group2.length + " \u4EBA \xB7 " + all.length + " \u6761\u8BB0\u5F55\u3000" + (focus ? "\u518D\u6B21\u70B9\u51FB\u9009\u4E2D\u4EBA\u7269\u53D6\u6D88\u805A\u7126" : "\u70B9\u51FB\u4EBA\u7269\u805A\u7126\u5173\u8054\u4E8B\u4EF6")
      )
    );
    if (group2.length > 12) wrap.append(hint("\u56FE\u4E2D\u663E\u793A\u524D 12 \u4EBA\u3002\u4E0B\u65B9\u5217\u8868\u4FDD\u7559\u5168\u90E8\u5173\u7CFB\uFF0C\u53EF\u9009\u62E9\u4EBA\u7269\u805A\u7126\u3002"));
    const small = names.length <= 2;
    const w = small ? 420 : Math.max(540, names.length * 84), h = small || focus && names.length === 3 ? 108 : Math.max(242, w * 0.49);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-label", "\u4EBA\u7269\u5173\u7CFB\uFF0C\u7BAD\u5934\u4ECE\u53D1\u8D77\u4EBA\u6307\u5411\u5BF9\u8C61\uFF0C\u4E0B\u65B9\u6709\u9010\u9879\u6587\u5B57\u8BB0\u5F55");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.style.minWidth = Math.round(w * 0.8) + "px";
    svg.style.maxWidth = Math.round(w * 1.15) + "px";
    svg.style.width = "100%";
    svg.style.fontSize = "14px";
    svg.style.display = "block";
    svg.style.margin = "auto";
    function shape3(tag, attrs, text = "") {
      const element = document.createElementNS(svg.namespaceURI, tag);
      for (const [k, v] of Object.entries(attrs)) element.setAttribute(k, String(v));
      element.textContent = text;
      svg.append(element);
      return element;
    }
    const pos = new Map(
      names.map((name4, i) => {
        const angle = 2 * Math.PI * (focus ? i - 1 : i) / Math.max(1, names.length - (focus ? 1 : 0));
        const center = !small && name4 === focus || names.length === 1;
        if (small && names.length === 2) return [name4, [i === 0 ? 76 : w - 76, h / 2]];
        return [
          name4,
          [
            w / 2 + (center ? 0 : Math.cos(angle) * (w / 2 - 84)),
            h / 2 + (center ? 0 : Math.sin(angle) * (h / 2 - 48))
          ]
        ];
      })
    );
    const short = (s, n) => Array.from(s).length > n ? Array.from(s).slice(0, n - 1).join("") + "\u2026" : s;
    const labels3 = [];
    const occupied = [...pos.values()].map(([x, y]) => ({ x, y, width: 128, height: 42 }));
    for (const group3 of pairs2.values()) {
      const [a, b, k] = group3.at(-1).relation;
      const [x, y] = pos.get(a), [u, v] = pos.get(b);
      const theta = Math.atan2(v - y, u - x);
      const bend = pairs2.has(JSON.stringify([b, a])) ? 32 : 0;
      const dx = -Math.sin(theta) * bend, dy = Math.cos(theta) * bend;
      const mx = (x + u) / 2, my = (y + v) / 2;
      const path = shape3("path", {
        d: `M ${x} ${y} Q ${mx + dx * 2} ${my + dy * 2} ${u} ${v}`,
        stroke: "var(--rule,#87a69b)",
        fill: "none",
        "stroke-width": group3.length === 1 ? 1.6 : 3
      });
      const note = document.createElementNS(svg.namespaceURI, "title");
      note.textContent = a + " \u2192 " + b + " \xB7 " + k + " \xB7 " + group3.length + " \u6761";
      path.append(note);
      const point = (t) => ({
        x: x + (u - x) * t + 4 * t * (1 - t) * dx,
        y: y + (v - y) * t + 4 * t * (1 - t) * dy
      });
      const tip = point(0.73);
      const angle = Math.atan2(v - y - 1.84 * dy, u - x - 1.84 * dx) * 180 / Math.PI;
      shape3("path", {
        d: "M -5 -4 L 5 0 L -5 4 Z",
        fill: "var(--mark,#38857b)",
        transform: `translate(${tip.x} ${tip.y}) rotate(${angle})`
      });
      const label3 = short(k, 6) + (group3.length > 1 ? " \xD7" + group3.length : "");
      const width = 14 + Array.from(label3).length * 14;
      const spot = [0.5, 0.35, 0.61].map(point).find(
        (p) => !occupied.some(
          (box) => Math.abs(box.x - p.x) < (width + box.width) / 2 + 3 && Math.abs(box.y - p.y) < box.height / 2 + 14
        )
      );
      if (!spot) continue;
      occupied.push({ ...spot, width, height: 24 });
      labels3.push(() => {
        shape3("rect", {
          x: spot.x - width / 2,
          y: spot.y - 12,
          width,
          height: 24,
          rx: 12,
          fill: "var(--focus-fill,#e3efe7)"
        });
        shape3("text", { x: spot.x, y: spot.y + 5, "text-anchor": "middle", fill: "var(--ink,#15574e)" }, label3);
      });
    }
    for (const draw2 of labels3) draw2();
    for (const [name4, [x, y]] of pos) {
      const label3 = short(name4, 7);
      const width = Math.max(68, Array.from(label3).length * 15 + 20);
      const box = shape3("rect", {
        cursor: "pointer",
        x: x - width / 2,
        y: y - 20,
        width,
        height: 40,
        rx: 18,
        fill: name4 === focus ? "var(--accent,#975a25)" : "var(--mark,#225753)"
      });
      const n = shape3(
        "text",
        { x, y: y + 5, "text-anchor": "middle", fill: "white", role: "button", tabindex: 0, cursor: "pointer" },
        label3
      );
      n.setAttribute("aria-label", name4);
      n.setAttribute("aria-pressed", String(name4 === focus));
      const pick = () => choose(name4 === focus ? "" : name4);
      n.addEventListener("click", pick);
      box.addEventListener("click", pick);
      n.addEventListener("keydown", (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          pick();
        }
      });
    }
    const scroll = el("div", "scroll");
    scroll.append(svg);
    wrap.append(scroll);
    return wrap;
  }
  function atlas(sim, jump, view2 = {}) {
    const p = sim.project, log = { ...sim, world: p.world, branch: p.branch };
    let time4 = Math.min(view2.time ?? p.horizon, p.horizon), viewer = view2.viewer ?? "", focus = view2.focus ?? "", filter = view2.filter ?? "", active2;
    const root = stack();
    function filterMenu(label3, options, value3, change) {
      const control = select(options, value3, (next) => {
        const focused = document.activeElement === control;
        change(next);
        if (focused && !control.isConnected) {
          const nextControl = root.querySelector('select[aria-label="' + label3 + '"]');
          nextControl?.focus({ preventScroll: true });
        }
      });
      control.setAttribute("aria-label", label3);
      return control;
    }
    const actors = [
      ...new Set(
        [
          ...sim.events.flatMap((e) => [
            e.actor,
            ...e.messages.map((m) => m.to),
            ...e.fragment?.relation?.slice(0, 2) ?? []
          ]),
          ...p.goals.map((g) => g.actor)
        ].filter((a) => !!a)
      )
    ];
    const range = document.createElement("input");
    range.type = "range";
    range.min = "0";
    range.max = String(p.horizon);
    range.value = String(time4);
    range.setAttribute("aria-label", "\u4E16\u754C\u65F6\u95F4");
    const stamp = pill("");
    const search = document.createElement("input");
    search.value = filter;
    search.placeholder = "\u641C\u7D22\u4E8B\u4EF6\u3001\u4EBA\u7269\u6216\u6545\u4E8B\u7EBF";
    const content = stack();
    const replay = view2.camera ? playback(
      range,
      () => viewer ? observe(log, viewer, p.horizon).map((o) => o.at) : log.events.flatMap((e) => [e.at, ...e.messages.map((m) => e.at + (m.delay ?? 0))]),
      (at) => {
        time4 = at;
        reset(true);
      }
    ) : void 0;
    let release;
    if (view2.camera)
      view2.dispose = () => {
        replay?.pause();
        release?.();
      };
    const reset = (keepFocus = false) => {
      active2 = void 0;
      view2.key = void 0;
      view2.back = void 0;
      view2.offset = 0;
      if (!keepFocus) {
        focus = "";
        if (view2.camera) delete view2.camera.subject;
      }
      render();
    };
    range.oninput = () => {
      time4 = Number(range.value);
      replay?.pause();
      reset(true);
    };
    search.oninput = () => {
      replay?.pause();
      filter = search.value;
      reset();
    };
    root.append(
      bar(
        row(title("\u4E16\u754C\u65F6\u95F4"), stamp, range, ...replay ? [replay.controls] : []),
        row(
          search,
          filterMenu(
            "\u89C2\u5BDF\u89C6\u89D2",
            [["", "\u4F5C\u8005\u5168\u77E5"], ...actors.map((a) => [a, a + " \u6240\u77E5"])],
            viewer,
            (v) => {
              replay?.pause();
              viewer = v;
              reset();
            }
          )
        )
      ),
      content
    );
    if (replay) {
      content.addEventListener("pointerdown", replay.pause, true);
      content.addEventListener("keydown", replay.pause, true);
    }
    search.setAttribute("aria-label", "\u7B5B\u9009\u4E8B\u4EF6");
    function render() {
      Object.assign(view2, { time: time4, viewer, focus, filter });
      const keyOf = (v) => v.event?.id ?? JSON.stringify([v.name, v.at, v.track, v.text]);
      stamp.textContent = "T" + time4;
      const data = visibleEntries(sim, time4, viewer);
      const shown = data.filter(
        (e) => [e.name, e.track, e.text, e.event?.actor, ...e.relation ?? []].some((v) => v?.includes(filter))
      );
      const allTimes = [...new Set(shown.map((e) => e.at))];
      const size2 = view2.size ?? 12;
      const offset = view2.offset = Math.min(
        view2.offset ?? 0,
        Math.max(0, Math.floor((allTimes.length - 1) / size2) * size2)
      );
      const end = allTimes.length - offset;
      const moments = allTimes.slice(Math.max(0, end - size2), end);
      const pageTo = (n) => {
        view2.offset = n;
        view2.key = void 0;
        render();
      };
      function locate(target, fromMap = false) {
        if (view2.camera) delete view2.camera.subject;
        if (!buttons.has(target)) {
          view2.back = { key: view2.key, offset, filter };
          filter = search.value = "";
          const ts = [...new Set(data.map((e) => e.at))];
          view2.offset = Math.floor((ts.length - 1 - ts.indexOf(target.at)) / size2) * size2;
          view2.key = keyOf(target);
          render();
        } else inspect2(target);
        if (fromMap) {
          content.querySelector(".dwField")?.scrollIntoView({ block: "nearest" });
          return;
        }
        const targetButton = content.querySelector("table button.active");
        if (targetButton) {
          targetButton.scrollIntoView({ block: "nearest", inline: "center" });
          revealMoment(targetButton);
        }
      }
      const recent = shown.filter((e) => moments.includes(e.at));
      const lanes = [...new Set(recent.map((e) => e.track))];
      const cells = /* @__PURE__ */ new Map();
      for (const entry of recent) {
        const key2 = entry.at + "/" + entry.track;
        if (!cells.has(key2)) cells.set(key2, []);
        cells.get(key2).push(entry);
      }
      const people = [
        ...new Set(
          shown.flatMap(
            (e) => [...e.relation?.slice(0, 2) ?? [], e.event?.actor].filter((s) => !!s)
          )
        )
      ];
      const table = el("table"), body = el("tbody");
      table.setAttribute("aria-label", "\u591A\u7EBF\u8FDB\u7A0B");
      table.addEventListener("focusin", ({ target }) => {
        if (target instanceof HTMLButtonElement && target.matches(":focus-visible")) revealMoment(target);
      });
      table.append(
        el("thead", "", el("tr", "", el("th", "", "\u6545\u4E8B\u7EBF"), ...moments.map((t) => el("th", "", "T" + t)))),
        body
      );
      const side = panel();
      release?.();
      const scene = view2.camera && recent.length ? field2(
        data,
        view2.camera,
        (e) => locate(e, true),
        viewer ? void 0 : view2.inspectPerson,
        view2.pinNode ? (t) => view2.pinNode({
          viewer,
          time: time4,
          kind: t.kind,
          key: t.kind === "event" ? t.entry.event?.id ?? String(data.indexOf(t.entry)) : t.name
        }) : void 0,
        { time: time4, changes: changesAt(sim, data, time4, viewer) }
      ) : void 0;
      release = scene?.dispose;
      function inspect2(v, restore = false) {
        scene?.show(v, restore);
        active2 = v;
        view2.key = keyOf(v);
        for (const b of table.querySelectorAll("button")) b.classList.remove("active");
        const node = buttons.get(v);
        node?.classList.add("active");
        table.querySelector(".currentLane")?.classList.remove("currentLane");
        node?.closest("tr")?.classList.add("currentLane");
        side.replaceChildren(hint("T" + v.at + "\u3000/\u3000" + v.track), title(v.name), el("p", "prose", v.text));
        const e = v.event;
        if (!e) return;
        if (view2.inspectEvent) side.append(btn("\u67E5\u770B\u4E8B\u4EF6\u8D44\u6599", () => view2.inspectEvent(e.id)));
        side.append(
          row(
            pill(
              e.status === "success" ? "\u6210\u529F" : e.status === "failed" ? "\u53D7\u963B" : "\u8FC7\u671F",
              e.status !== "success"
            ),
            hint(e.actor ?? "")
          )
        );
        if (e.decision) side.append(hint("\u8BA1\u5212\u3000" + e.decision.steps.join(" \u2192 ")));
        for (const issue of e.issues)
          side.append(
            el(
              "p",
              "notice",
              [
                issue.key,
                issue.expected !== void 0 ? "\u9700\u8981 " + issue.expected : "",
                issue.actual !== void 0 ? "\u5B9E\u9645 " + issue.actual : "",
                issue.kind,
                issue.source
              ].join(" ")
            )
          );
        for (const [k, value3] of Object.entries(e.sets)) side.append(bar(k, pill(String(value3))));
        function refs(label3, ids) {
          if (!ids.length) return;
          const links = row(hint(label3));
          for (const id2 of ids) {
            const target = data.find((item) => item.event?.id === id2);
            if (target)
              links.append(
                btn(target.name, () => {
                  locate(target);
                })
              );
          }
          side.append(links);
        }
        refs("\u524D\u56E0", e.causes);
        refs("\u6D88\u606F", e.informedBy);
        refs(
          "\u5F71\u54CD",
          impact({ ...log, events: log.events.filter((o) => o.at <= time4) }, [e.id]).affected.slice(1)
        );
        const refsInText = p.passages.filter((t) => t.event === e.id);
        for (const t of refsInText)
          side.append(
            btn(
              refsInText.length === 1 ? "\u67E5\u770B\u539F\u6587" : "\u7B2C " + (p.passages.indexOf(t) + 1) + " \u6BB5 \xB7 " + t.text.slice(0, 20),
              () => jump(t.id)
            )
          );
        side.append(details("\u4E8B\u4EF6\u8BB0\u5F55", e));
      }
      const buttons = /* @__PURE__ */ new Map();
      for (const lane of lanes) {
        const marker = el("span", "laneDot");
        marker.style.background = [
          "var(--mark,#30897b)",
          "var(--blue,#607abc)",
          "var(--gold,#bd783f)",
          "var(--org,#995e9e)",
          "var(--accent,#758348)",
          "var(--rose,#ae5963)"
        ][body.children.length % 6];
        const tr = el("tr", "", el("td", "", marker, lane));
        for (const at of moments) {
          const cell = el("td");
          for (const item of cells.get(at + "/" + lane) ?? []) {
            const b = btn(
              item.name,
              () => {
                inspect2(item);
                scene?.root.scrollIntoView({ block: "nearest" });
              },
              item.event?.status ?? ""
            );
            buttons.set(item, b);
            cell.append(b);
          }
          tr.append(cell);
        }
        body.append(tr);
      }
      if (recent.length) inspect2(recent.find((v) => keyOf(v) === view2.key) ?? recent.at(-1), true);
      else side.append(hint("\u5F53\u524D\u8303\u56F4\u6682\u65E0\u8BB0\u5F55\u3002\u8BD5\u8BD5\u63A8\u8FDB\u65F6\u95F4\u6216\u6DFB\u52A0\u4E8B\u4EF6\u3002"));
      const facts2 = viewer ? beliefs(log.events, viewer, time4) : snapshot(log, time4);
      if (!people.includes(focus)) focus = "";
      view2.focus = focus;
      function selectPerson(n) {
        focus = n;
        if (view2.camera && n) view2.camera.sky = false;
        if (view2.camera) view2.camera.subject = n ? { kind: "person", name: n } : void 0;
        render();
      }
      const relations = panel(
        bar(
          title("\u4E8B\u4EF6\u4E2D\u7684\u4EBA\u7269\u4E92\u52A8"),
          filterMenu(
            "\u7B5B\u9009\u4E92\u52A8\u4EBA\u7269",
            [["", "\u5168\u90E8\u4EBA\u7269"], ...people.map((n) => [n, n])],
            focus,
            selectPerson
          )
        )
      );
      if (!viewer && focus && view2.inspectPerson)
        relations.append(btn("\u67E5\u770B" + focus + "\u7684\u8D44\u6599", () => view2.inspectPerson(focus)));
      if (people.length) {
        relations.append(network2(people, shown, focus, selectPerson));
        const records = stack();
        records.classList.add("relationshipHistory");
        for (const v of shown.filter((v2) => v2.relation && (!focus || v2.relation.slice(0, 2).includes(focus)))) {
          const [a, b, k] = v.relation;
          records.append(
            bar(
              a + " \u2192 " + b,
              pill(k),
              btn("T" + v.at + " \xB7 " + v.name, () => {
                locate(v);
                side.scrollIntoView({ block: "nearest" });
              })
            )
          );
        }
        if (records.childElementCount) relations.append(records);
      } else
        relations.append(
          hint("\u6B64\u8303\u56F4\u6682\u65E0\u4EBA\u7269\u4E92\u52A8\u3002" + (view2.inspectPerson ? "\u67E5\u770B\u8BBE\u5B9A\u4E0E\u52BF\u529B\u8BF7\u5207\u6362\u5230\u300C\u5173\u7CFB\u300D\u3002" : ""))
        );
      const state = panel(
        title(viewer ? "\u4EBA\u7269\u8BA4\u77E5" : "\u4E16\u754C\u4E8B\u5B9E"),
        ...[...facts2].map(([k, v]) => bar(k, pill(String(v.value))))
      );
      if (viewer) {
        const view3 = mind(log, viewer, time4);
        for (const t of view3.trust) state.append(bar("\u5BF9" + t.person + "\u7684\u4FE1\u4EFB", pill(String(t.score))));
        for (const m of view3.memories.slice().reverse()) state.append(hint("T" + m.at + " \xB7 " + m.note));
      }
      if (!viewer)
        for (const g of p.goals) {
          const next = plan(p, log.events, g, time4 + 1);
          const status3 = {
            locked: "\u7B49\u5F85\u524D\u4E00\u9636\u6BB5",
            ready: "\u5F85\u786E\u8BA4\u8FBE\u6210",
            suspended: "\u4FE1\u4EFB\u4E0D\u8DB3\uFF0C\u6682\u7F13",
            withdrawn: "\u5DF2\u64A4\u9500",
            dormant: "\u7B49\u5F85\u6D88\u606F",
            planned: "\u6709\u53EF\u884C\u8BA1\u5212",
            expired: "\u5DF2\u8FC7\u671F",
            satisfied: "\u81EA\u8BA4\u8FBE\u6210",
            paused: "\u5DF2\u6682\u505C",
            waiting: "\u7B49\u5F85\u6761\u4EF6",
            limited: "\u641C\u7D22\u8FBE\u5230\u4E0A\u9650"
          }[next.state];
          const item = stack(
            bar(g.actor + " \xB7 " + g.id, pill(status3)),
            hint(
              "T" + g.at + " \u2013 T" + g.until + "\u3000\u76EE\u6807 " + Object.entries(g.target).map(([k, v]) => k + " = " + v).join("\uFF0C")
            )
          );
          if (g.trigger)
            item.append(
              hint(
                "\u89E6\u53D1\u6E20\u9053\u3000" + g.trigger.via + (next.activation ? " \xB7 T" + next.activation.delivered + " \u6536\u5230" : "")
              )
            );
          for (const c of next.trust ?? [])
            item.append(
              hint((c.rule ?? "\u76EE\u6807") + " \xB7 \u5BF9" + c.person + "\u7684\u4FE1\u4EFB " + c.score + "\uFF0C\u8981\u6C42\u81F3\u5C11 " + c.min)
            );
          if (next.withdrawal)
            item.append(hint("T" + next.withdrawal.delivered + " \u6536\u5230\u64A4\u9500\u6D88\u606F \xB7 " + g.withdraw?.via));
          if (next.steps.length) item.append(hint("\u53EF\u80FD\u884C\u52A8\u3000" + next.steps.join(" \u2192 ")));
          if (next.state === "waiting") {
            const memory = beliefs(log.events, g.actor, time4);
            if (time4 + 1 < g.at) item.append(hint("\u5C1A\u672A\u5F00\u59CB"));
            else
              for (const r of p.rules.filter((r2) => r2.actor === g.actor)) {
                const missing = Object.entries(r.needs).filter(([k, v]) => memory.get(k)?.value !== v).map(([k, v]) => k + " \u9700\u8981 " + v + "\uFF0C\u6240\u77E5 " + (memory.get(k)?.value ?? "\u672A\u77E5"));
                if (missing.length) item.append(hint(r.id + " \xB7 " + missing.join(" / ")));
              }
          }
          state.append(item);
        }
      const order2 = stack();
      if (!viewer && view2.order) {
        const byId2 = new Map(shown.map((v) => [v.event?.id, v]));
        const inText = new Set(p.passages.map((t) => t.event));
        p.passages.forEach((t, i) => {
          const v = byId2.get(t.event);
          if (v && moments.includes(v.at))
            order2.append(
              bar(
                btn((t.chapter ?? "\u6B63\u6587") + " \xB7 \u7B2C " + (i + 1) + " \u6BB5", () => jump(t.id)),
                btn("T" + v.at + " \xB7 " + v.name, () => inspect2(v))
              )
            );
        });
        const off = recent.filter((v) => !inText.has(v.event.id));
        if (off.length)
          order2.append(hint("\u5C1A\u672A\u5165\u7A3F"), ...off.map((v) => btn("T" + v.at + " \xB7 " + v.name, () => inspect2(v))));
      }
      const sheet = panel(
        bar(title("\u591A\u7EBF\u8FDB\u7A0B"), hint(lanes.length + " \u6761\u7EBF \xB7 " + recent.length + " \u9879")),
        row(
          ...!viewer ? [
            btn(view2.order ? "\u56DE\u5230\u65F6\u95F4\u7EBF" : "\u6309\u6BB5\u5E8F\u67E5\u770B", () => {
              view2.order = !view2.order;
              render();
            })
          ] : [],
          filterMenu(
            "\u6BCF\u9875\u65F6\u523B\u6570",
            [6, 12, 24].map((n) => [String(n), n + " \u4E2A\u65F6\u523B"]),
            String(size2),
            (v) => {
              view2.size = Number(v);
              pageTo(0);
            }
          ),
          ...end > size2 ? [btn("\u66F4\u65E9", () => pageTo(offset + size2))] : [],
          ...offset ? [btn("\u66F4\u665A", () => pageTo(Math.max(0, offset - size2)))] : [],
          ...view2.back ? [
            btn("\u8FD4\u56DE\u8FFD\u6EAF\u8D77\u70B9", () => {
              const b = view2.back;
              filter = search.value = b.filter;
              view2.offset = b.offset;
              view2.key = b.key;
              view2.back = void 0;
              render();
            })
          ] : []
        ),
        hint("\u4EC5\u5217\u6709\u8BB0\u5F55\u7684\u65F6\u523B\u3000" + (moments.length ? "T" + moments[0] + " \u2013 T" + moments.at(-1) : "")),
        !viewer && view2.order ? el("div", "scroll", order2) : el("div", "scroll", table)
      );
      const primary = scene ? el("div", "cols dwMapGrid", scene.root, el("div", "dwInspector", scene.tray, side)) : el("div", "cols", sheet, side);
      content.replaceChildren(primary, ...scene ? [sheet] : [], el("div", "cols", relations, state));
    }
    render();
    return root;
  }

  // src/sample/harbor.ts
  var hero = "\u6C88\u6F84";
  var courier = "\u9646\u4E03";
  var seal = {
    track: "\u5BFB\u7236",
    title: "\u62FE\u5230\u94DC\u5370",
    detail: "\u6C88\u6F84\u4ECE\u77F3\u7F1D\u91CC\u6478\u51FA\u4E00\u679A\u94DC\u5370\u3002\u53F3\u4E0B\u89D2\u7F3A\u4E86\u4E00\u5C0F\u5757\uFF0C\u90A3\u662F\u7236\u4EB2\u968F\u8EAB\u5E26\u7684\u4E1C\u897F\u3002",
    relation: [hero, "\u6C88\u821F", "\u7236\u5973"]
  };
  var order = {
    track: "\u6E2F\u52A1",
    title: "\u98CE\u66B4\u5C06\u81F3",
    detail: "\u6E2F\u52A1\u957F\u7F57\u5C9A\u6258\u6C88\u6F84\u70B9\u4EAE\u897F\u706F\u5854\uFF0C\u5165\u591C\u524D\u8981\u51B3\u5B9A\u662F\u5426\u5C01\u6E2F\u3002",
    relation: ["\u7F57\u5C9A", hero, "\u59D4\u6258"]
  };
  var light = {
    track: "\u5BFB\u7236",
    title: "\u706F\u5854\u590D\u660E",
    detail: "\u6C88\u6F84\u70B9\u7740\u706F\u82AF\u3002\u6D77\u9762\u6D6E\u51FA\u4E00\u6761\u5C0F\u8247\uFF0C\u8239\u5C3E\u6302\u7740\u7236\u4EB2\u5E38\u7528\u7684\u84DD\u5E03\u3002"
  };
  var letter = {
    track: "\u5BFB\u7236",
    title: "\u53D1\u73B0\u4FE1\u5C01",
    detail: "\u508D\u665A\u6362\u6CB9\u65F6\uFF0C\u4E00\u5C01\u4FE1\u4ECE\u7BB1\u76D6\u5939\u5C42\u6ED1\u4E86\u4E0B\u6765\u3002\u706B\u6F06\u7684\u53F3\u4E0B\u89D2\u6070\u597D\u7A7A\u4E86\u4E00\u5757\u3002"
  };
  var match = {
    track: "\u5BFB\u7236",
    title: "\u5370\u75D5\u543B\u5408",
    detail: "\u6C88\u6F84\u628A\u94DC\u5370\u8D34\u5728\u706B\u6F06\u4E0A\u3002\u7F3A\u53E3\u4E25\u4E1D\u5408\u7F1D\u3002\u4FE1\u7EB8\u4E0A\u6709\u7236\u4EB2\u7684\u7B14\u8FF9\uFF0C\u843D\u6B3E\u662F\u4E09\u5929\u524D\u3002"
  };
  var wake = { track: "\u5BFB\u7236", title: "\u53EA\u5269\u5C3E\u6D6A", detail: "\u6C88\u6F84\u8DD1\u5230\u5824\u5CB8\u5C3D\u5934\u3002\u6D77\u4E0A\u53EA\u5269\u4E00\u9053\u6CDB\u767D\u7684\u5C3E\u6D6A\u3002" };
  var ask = {
    track: "\u5BFB\u7236",
    title: "\u8FFD\u95EE\u53BB\u5411",
    detail: "\u7F57\u5C9A\u9012\u6765\u51FA\u6E2F\u7C3F\u3002\u6C88\u6F84\u7528\u6307\u7532\u5212\u8FC7\u6700\u540E\u4E00\u4E2A\u540D\u5B57\uFF0C\u9646\u4E03\u3002",
    relation: [hero, courier, "\u8FFD\u67E5"]
  };
  var seen = (fragment2) => ({ to: hero, via: "\u4EB2\u5386", fragment: { ...fragment2 } });
  function harbor(closed, options = {}) {
    const access = closed ? "\u5C01\u6E2F" : "\u5F00\u653E";
    const port = {
      track: "\u6E2F\u52A1",
      title: closed ? "\u843D\u7D22\u5C01\u6E2F" : "\u4FDD\u7559\u822A\u9053",
      detail: closed ? "\u7F57\u5C9A\u547D\u4EBA\u7EDE\u8D77\u94C1\u7D22\uFF0C\u6E2F\u5185\u7684\u8239\u53EA\u4E00\u5F8B\u9760\u5CB8\u3002" : "\u7F57\u5C9A\u7ED9\u6700\u540E\u4E00\u6279\u8239\u7559\u51FA\u4E86\u822A\u9053\u3002"
    };
    return {
      world: "\u6F6E\u6C50\u6765\u4FE1",
      branch: [
        access,
        options.returned ? "\u8FD8\u8239" : "\u7559\u8239",
        options.informed === false ? "\u672A\u77E5" : "\u5DF2\u77E5",
        options.away ? "\u79BB\u5F00" : "\u7559\u5B88"
      ].join("/"),
      domains: {
        \u822A\u9053: ["\u5C01\u6E2F", "\u5F00\u653E"],
        \u5FEB\u8247: ["\u8239\u4E3B", courier],
        \u4FE1\u4EF6: [courier, "\u5916\u6D77", "\u706F\u5854", hero],
        \u6C88\u6F84\u4F4D\u7F6E: ["\u706F\u5854", "\u9547\u4E0A"],
        \u94DC\u5370: [hero]
      },
      actions: [
        {
          id: "initial",
          at: 0,
          sets: { \u5FEB\u8247: "\u8239\u4E3B", \u822A\u9053: "\u5F00\u653E" },
          messages: [{ to: courier, via: "\u6628\u65E5\u901A\u544A", believes: { \u822A\u9053: "\u5F00\u653E" } }]
        },
        { id: "seal", at: 1, actor: hero, sets: { \u94DC\u5370: hero }, fragment: seal, messages: [seen(seal)] },
        { id: "order", at: 1, fragment: order, messages: [seen(order)] },
        {
          id: "parcel",
          at: 1,
          sets: { \u4FE1\u4EF6: courier },
          fragment: {
            track: "\u5BC6\u4FE1",
            title: "\u6258\u4ED8\u5BC6\u4FE1",
            detail: "\u6C88\u821F\u8EB2\u5728\u76D0\u4ED3\u91CC\uFF0C\u628A\u4FE1\u4EA4\u7ED9\u9646\u4E03\uFF0C\u5631\u5490\u4ED6\u8D76\u5728\u6DA8\u6F6E\u524D\u9001\u53BB\u5916\u6D77\u3002",
            relation: ["\u6C88\u821F", courier, "\u6258\u4FE1"]
          }
        },
        {
          id: "light",
          at: 3,
          after: ["order"],
          actor: hero,
          sets: { \u6C88\u6F84\u4F4D\u7F6E: "\u706F\u5854" },
          fragment: light,
          messages: [seen(light)]
        },
        {
          id: "port",
          at: 3,
          after: ["order"],
          sets: { \u822A\u9053: access },
          fragment: port,
          messages: [
            seen(port),
            {
              to: courier,
              via: "\u6E2F\u52A1\u901A\u544A",
              delay: options.informed === false ? 4 : 1,
              believes: { \u822A\u9053: access }
            }
          ]
        },
        {
          id: "boat",
          at: 3,
          after: ["parcel"],
          actor: courier,
          needs: { \u5FEB\u8247: "\u8239\u4E3B" },
          sets: { \u5FEB\u8247: courier },
          fragment: { track: "\u5BC6\u4FE1", title: "\u501F\u5230\u5FEB\u8247", detail: "\u9646\u4E03\u501F\u5230\u4E00\u8258\u5FEB\u8247\uFF0C\u628A\u4FE1\u585E\u8FDB\u8896\u53E3\uFF0C\u89E3\u5F00\u7F06\u7EF3\u3002" }
        },
        ...options.returned ? [{ id: "return", at: 4, actor: courier, needs: { \u5FEB\u8247: courier }, sets: { \u5FEB\u8247: "\u8239\u4E3B" } }] : [],
        ...options.away ? [{ id: "leave", at: 4, actor: hero, sets: { \u6C88\u6F84\u4F4D\u7F6E: "\u9547\u4E0A" } }] : [],
        {
          id: "sail",
          at: 5,
          actor: courier,
          goal: "\u51FA\u6E2F\u9012\u4FE1",
          choice: "\u9001\u4FE1",
          priority: 1,
          expects: { \u822A\u9053: "\u5F00\u653E" },
          needs: { \u5FEB\u8247: courier, \u822A\u9053: "\u5F00\u653E", \u4FE1\u4EF6: courier },
          uses: ["\u5FEB\u8247"],
          sets: { \u4FE1\u4EF6: "\u5916\u6D77" },
          fragment: { track: "\u5BC6\u4FE1", title: "\u5FEB\u8247\u51FA\u6D77", detail: "\u822A\u9053\u5C1A\u901A\uFF0C\u9646\u4E03\u628A\u4FE1\u5E26\u51FA\u4E86\u6E2F\u53E3\u3002" },
          onFailure: {
            messages: [
              {
                to: courier,
                via: "\u4EB2\u5386",
                fragment: { track: "\u5BC6\u4FE1", title: "\u672A\u80FD\u51FA\u6D77", detail: "\u9646\u4E03\u6CA1\u80FD\u5982\u671F\u51FA\u6E2F\u3002" }
              }
            ]
          }
        },
        {
          id: "hide",
          at: 5,
          actor: courier,
          goal: "\u6682\u65F6\u4FDD\u5168\u4FE1\u4EF6",
          choice: "\u9001\u4FE1",
          expects: { \u822A\u9053: "\u5C01\u6E2F" },
          needs: { \u4FE1\u4EF6: courier },
          sets: { \u4FE1\u4EF6: "\u706F\u5854" },
          fragment: { track: "\u5BC6\u4FE1", title: "\u8F6C\u85CF\u706F\u5854", detail: "\u9646\u4E03\u6539\u8D70\u65F1\u8DEF\uFF0C\u628A\u4FE1\u85CF\u8FDB\u706F\u5854\u7684\u6CB9\u7BB1\u3002" }
        },
        {
          id: "letter",
          at: 6,
          actor: hero,
          needs: { \u6C88\u6F84\u4F4D\u7F6E: "\u706F\u5854", \u4FE1\u4EF6: "\u706F\u5854" },
          sets: { \u4FE1\u4EF6: hero },
          messages: [{ ...seen(letter), believes: { \u4FE1\u4EF6: hero } }],
          fragment: letter
        },
        {
          id: "wake",
          at: 6,
          after: ["sail"],
          actor: hero,
          needs: { \u6C88\u6F84\u4F4D\u7F6E: "\u706F\u5854" },
          fragment: wake,
          messages: [seen(wake)]
        },
        {
          id: "match",
          at: 7,
          actor: hero,
          expects: { \u4FE1\u4EF6: hero },
          needs: { \u94DC\u5370: hero, \u4FE1\u4EF6: hero },
          fragment: match,
          messages: [seen(match)]
        },
        {
          id: "offshore",
          at: 7,
          after: ["sail"],
          fragment: { track: "\u5BC6\u4FE1", title: "\u5916\u6D77\u4EA4\u63A5", detail: "\u9646\u4E03\u628A\u5BC6\u4FE1\u4EA4\u7ED9\u63A5\u5E94\u4EBA\u3002" }
        },
        { id: "ask", at: 7, after: ["wake"], actor: hero, fragment: ask, messages: [seen(ask)] }
      ]
    };
  }
  function edition(scenario2, found) {
    const page = (event, text) => ({ id: event, event, version: "1", text, reveals: [event] });
    const anchor2 = (passage2, quote) => ({ passage: passage2, quote, version: "1" });
    return {
      id: "\u5BFB\u7236",
      world: scenario2.world,
      branch: scenario2.branch,
      passages: [
        page("seal", seal.detail),
        page("light", light.detail),
        ...found ? [page("letter", letter.detail), page("match", match.detail)] : [page("wake", wake.detail), page("ask", ask.detail)]
      ],
      promises: [
        {
          question: "\u7F3A\u89D2\u7684\u94DC\u5370",
          seed: anchor2("seal", "\u53F3\u4E0B\u89D2\u7F3A\u4E86\u4E00\u5C0F\u5757"),
          earliest: 3,
          due: 4,
          evidence: found ? [anchor2("letter", "\u706B\u6F06\u7684\u53F3\u4E0B\u89D2")] : [null],
          ...found && { payoff: anchor2("match", "\u7F3A\u53E3\u4E25\u4E1D\u5408\u7F1D") }
        }
      ]
    };
  }
  function livingHarbor() {
    const s = harbor(true);
    const actor = "\u7F57\u5C9A";
    s.domains.\u6E2F\u7C3F = ["\u8C03\u53D6", "\u5C01\u5B58"];
    s.domains.\u63A5\u5E94 = ["\u64A4\u79BB"];
    s.actions.find((a) => a.id === "order").messages.push({
      to: actor,
      via: "\u65E7\u4E8B",
      memory: { note: "\u4E0A\u6B21\u98CE\u66B4\uFF0C\u503C\u591C\u4EBA\u5192\u9669\u9001\u56DE\u4E86\u5931\u8E2A\u8239\u5458\u7684\u540D\u5355\u3002", trust: { person: "\u503C\u591C\u4EBA", delta: 40 } }
    });
    s.actions.find((a) => a.id === "hide").messages = [
      {
        to: actor,
        via: "\u5DE1\u591C\u5BC6\u62A5",
        delay: 4,
        memory: { note: "\u503C\u591C\u4EBA\u4EA4\u6765\u7684\u6CB9\u7BB1\u62D3\u5370\u4E0E\u5C01\u6761\u543B\u5408\u3002", trust: { person: "\u503C\u591C\u4EBA", delta: 15 } }
      }
    ];
    s.goals = [
      { id: "\u5C01\u5B58\u6E2F\u7C3F", actor, at: 6, until: 12, target: { \u6E2F\u7C3F: "\u5C01\u5B58" }, trigger: { via: "\u5DE1\u591C\u5BC6\u62A5" } },
      {
        id: "\u64A4\u8D70\u63A5\u5E94\u4EBA",
        actor: courier,
        at: 8,
        until: 14,
        target: { \u63A5\u5E94: "\u64A4\u79BB" },
        trigger: { via: "\u8D26\u623F\u53E3\u4FE1", believes: { \u6E2F\u7C3F: "\u5C01\u5B58" } }
      }
    ];
    s.rules = [
      {
        id: "\u67E5\u6863",
        trust: { person: "\u503C\u591C\u4EBA", min: 30 },
        actor,
        needs: {},
        sets: { \u6E2F\u7C3F: "\u8C03\u53D6" },
        fragment: { title: "\u591C\u8C03\u6E2F\u7C3F", track: "\u6E2F\u52A1", detail: "\u7F57\u5C9A\u8BA9\u503C\u591C\u4EBA\u53D6\u51FA\u5F53\u5929\u7684\u51FA\u5165\u6E2F\u7C3F\u3002" }
      },
      {
        id: "\u72EC\u81EA\u6838\u67E5",
        actor,
        needs: {},
        sets: { \u6E2F\u7C3F: "\u8C03\u53D6" },
        cost: 3,
        fragment: { title: "\u72EC\u67E5\u6E2F\u7C3F", track: "\u6E2F\u52A1", detail: "\u7F57\u5C9A\u652F\u5F00\u503C\u591C\u4EBA\uFF0C\u4EB2\u81EA\u53BB\u5E93\u623F\u7FFB\u67E5\u5F53\u665A\u7684\u6E2F\u7C3F\u3002" }
      },
      {
        id: "\u9501\u5165\u94C1\u67DC",
        actor,
        needs: { \u6E2F\u7C3F: "\u8C03\u53D6" },
        sets: { \u6E2F\u7C3F: "\u5C01\u5B58" },
        messages: [{ to: courier, via: "\u8D26\u623F\u53E3\u4FE1", delay: 2, believes: { \u6E2F\u7C3F: "\u5C01\u5B58" } }],
        fragment: { title: "\u5C01\u5B58\u6E2F\u7C3F", track: "\u6E2F\u52A1", detail: "\u7F57\u5C9A\u7ED9\u94C1\u67DC\u4E0A\u4E86\u4E24\u9053\u9501\u3002\u8D26\u623F\u8D81\u6362\u73ED\u6258\u4EBA\u4F20\u8BDD\u3002" }
      },
      {
        id: "\u53D1\u51FA\u64A4\u79BB\u4FE1\u53F7",
        actor: courier,
        needs: { \u6E2F\u7C3F: "\u5C01\u5B58" },
        sets: { \u63A5\u5E94: "\u64A4\u79BB" },
        fragment: { title: "\u7184\u706D\u5CB8\u706F", track: "\u5BC6\u4FE1", detail: "\u9646\u4E03\u5439\u7184\u5CB8\u8FB9\u7684\u4E24\u76CF\u706F\uFF0C\u63A5\u5E94\u7684\u5C0F\u8247\u6389\u5934\u9A76\u5165\u96FE\u4E2D\u3002" }
      }
    ];
    return s;
  }

  // src/sample/theatre.ts
  function theatre(misled = true) {
    return {
      world: "\u5267\u56E2",
      branch: misled ? "\u8BEF\u4F20" : "\u5BF9\u7167",
      domains: {
        \u9996\u6F14: ["\u7167\u5E38", "\u53D6\u6D88"],
        \u620F\u670D: ["\u8863\u67DC", "\u7532", "\u4E59"],
        \u66FF\u8865\u4F4D\u7F6E: ["\u5BBF\u820D", "\u540E\u53F0"],
        \u767B\u53F0: [true, false]
      },
      actions: [
        {
          id: "\u51C6\u5907",
          at: 0,
          sets: { \u9996\u6F14: "\u7167\u5E38", \u620F\u670D: "\u8863\u67DC", \u66FF\u8865\u4F4D\u7F6E: "\u5BBF\u820D", \u767B\u53F0: false },
          messages: [{ to: "\u66FF\u8865", via: "\u6392\u73ED\u8868", believes: { \u9996\u6F14: "\u7167\u5E38" } }]
        },
        ...misled ? [{ id: "\u8BEF\u4F20", at: 1, messages: [{ to: "\u66FF\u8865", via: "\u53E3\u4FE1", believes: { \u9996\u6F14: "\u53D6\u6D88" } }] }] : [],
        { id: "\u66F4\u6B63", at: 1, messages: [{ to: "\u66FF\u8865", via: "\u7535\u62A5", delay: 4, believes: { \u9996\u6F14: "\u7167\u5E38" } }] },
        ...["\u7532", "\u4E59"].map((actor) => ({
          id: "\u9886\u8863-" + actor,
          at: 2,
          actor,
          goal: "\u8D76\u4E0A\u9996\u6F14",
          priority: actor === "\u7532" ? 1 : 0,
          needs: { \u620F\u670D: "\u8863\u67DC" },
          sets: { \u620F\u670D: actor }
        })),
        {
          id: "\u8D76\u5F80\u5267\u573A",
          at: 2,
          until: 3,
          actor: "\u66FF\u8865",
          goal: "\u51C6\u65F6\u5230\u573A",
          expects: { \u9996\u6F14: "\u7167\u5E38" },
          needs: { \u66FF\u8865\u4F4D\u7F6E: "\u5BBF\u820D" },
          sets: { \u66FF\u8865\u4F4D\u7F6E: "\u540E\u53F0" }
        },
        {
          id: "\u66FF\u8865\u767B\u53F0",
          at: 4,
          until: 4,
          actor: "\u66FF\u8865",
          goal: "\u53C2\u52A0\u8C22\u5E55",
          expects: { \u9996\u6F14: "\u7167\u5E38" },
          needs: { \u66FF\u8865\u4F4D\u7F6E: "\u540E\u53F0", \u9996\u6F14: "\u7167\u5E38" },
          sets: { \u767B\u53F0: true }
        }
      ]
    };
  }

  // src/project/markdown.ts
  function manuscriptMarkdown(pages) {
    return pages.map(({ chapter, text }, i) => {
      const title2 = chapter || "\u6B63\u6587";
      const same = i > 0 && title2 === (pages[i - 1].chapter || "\u6B63\u6587");
      return (same ? "" : "## " + title2 + "\n\n") + text;
    }).join("\n\n");
  }

  // src/studio/editors.ts
  var split = (s) => s.split(/[,，]/).map((t) => t.trim()).filter(Boolean);
  var pairs = (s) => Object.fromEntries(
    split(s).map((pair) => {
      const i = pair.indexOf("=");
      if (i < 1) throw Error("\u8BF7\u586B\u5199 \u5C5E\u6027=\u503C");
      return [pair.slice(0, i).trim(), pair.slice(i + 1).trim()];
    })
  );
  var fmt = (a) => Object.entries(a ?? {}).map(([k, v]) => k + "=" + v).join("\uFF0C");
  function editors(tab2, p, s, change, download2, index = 0) {
    const log = { ...s, world: p.world, branch: p.branch };
    const remove = (key2, i) => btn("\u79FB\u9664", () => {
      if (confirm("\u4ECE\u5F53\u524D\u8349\u7A3F\u79FB\u9664\uFF1F")) change((c) => c[key2].splice(i, 1));
    });
    const events = s.events.filter((e) => e.status === "success").map((e) => [e.id, e.fragment?.title ?? e.id]);
    const line = (t, ...buttons) => el("div", "item", bar(el("h3", "", t), row(...buttons)));
    const move = (i, offset) => btn(
      offset > 0 ? "\u2193" : "\u2191",
      () => change((c) => {
        if (!c.passages[i + offset]) return;
        c.passages.splice(i + offset, 0, ...c.passages.splice(i, 1));
      })
    );
    if (tab2 === "\u624B\u7A3F") {
      let edit6 = function(i = p.passages.length) {
        const old = p.passages[i];
        form(
          old ? "\u4FEE\u6539\u6BB5\u843D" : "\u65B0\u5199\u4E00\u6BB5",
          {
            chapter: ["\u7AE0\u8282", old?.chapter ?? "\u7B2C\u4E00\u7AE0"],
            text: ["\u6B63\u6587", old?.text, 11],
            event: ["\u5173\u8054\u4E8B\u4EF6", old?.event ?? "", [["", "\u81EA\u52A8\u521B\u5EFA\u573A\u666F\u4E8B\u4EF6"], ...events]],
            reveals: ["\u672C\u6BB5\u63ED\u793A\u7684\u5185\u5BB9\uFF0C\u7528\u9017\u53F7\u5206\u9694", old?.reveals.join("\uFF0C")]
          },
          (d) => change((c) => {
            if (!d.text.trim()) throw Error("\u8BF7\u8F93\u5165\u6B63\u6587");
            const id2 = old?.id ?? crypto.randomUUID();
            const event = d.event || "\u573A\u666F-" + crypto.randomUUID();
            if (!d.event)
              c.actions.push({
                id: event,
                at: p.horizon,
                fragment: { track: "\u6B63\u6587", title: d.chapter, detail: "\u6B63\u6587\u573A\u666F" }
              });
            c.passages[i] = {
              id: id2,
              version: old?.text === d.text && old.event === event ? old.version : crypto.randomUUID(),
              text: d.text,
              chapter: d.chapter,
              event,
              reveals: split(d.reveals)
            };
          })
        );
      };
      var edit5 = edit6;
      return stack(
        row(
          btn("\u65B0\u5199\u4E00\u6BB5", () => edit6(), "primary"),
          ...p.passages[index] ? [btn("\u7F16\u8F91", () => edit6(index)), move(index, -1), move(index, 1), remove("passages", index)] : []
        ),
        btn("\u5BFC\u51FA Markdown", () => download2(p.world + ".md", manuscriptMarkdown(p.passages)))
      );
    }
    if (tab2 === "\u4E16\u754C\u8BBE\u5B9A") {
      let recollection2 = function(i, j) {
        const old = j === void 0 ? void 0 : p.actions[i].messages?.[j];
        const t = old?.memory?.trust;
        form(
          "\u4EBA\u7269\u7ECF\u5386",
          {
            recipient: ["\u8BB0\u4F4F\u8FD9\u4EF6\u4E8B\u7684\u4EBA", old?.to],
            via: ["\u83B7\u77E5\u6E20\u9053", old?.via ?? "\u4EB2\u5386"],
            delay: ["\u9001\u8FBE\u5EF6\u8FDF", String(old?.delay ?? 0)],
            note: ["\u7ECF\u5386\u5185\u5BB9", old?.memory?.note, 3],
            person: ["\u4FE1\u4EFB\u5BF9\u8C61\uFF0C\u53EF\u7559\u7A7A", t?.person],
            delta: ["\u4FE1\u4EFB\u53D8\u5316\uFF0C\u6574\u6570 -100 \u5230 100", t ? String(t.delta) : ""]
          },
          (d) => change((c) => {
            if (!!d.person.trim() !== !!d.delta.trim()) throw Error("\u8BF7\u540C\u65F6\u586B\u5199\u4FE1\u4EFB\u5BF9\u8C61\u548C\u53D8\u5316\u503C");
            const messages2 = c.actions[i].messages ??= [];
            messages2[j ?? messages2.length] = {
              ...old,
              to: d.recipient,
              via: d.via,
              delay: Number(d.delay),
              memory: {
                note: d.note,
                trust: d.person.trim() ? { person: d.person, delta: Number(d.delta) } : void 0
              }
            };
          })
        );
      }, action3 = function(i = p.actions.length) {
        const v = p.actions[i];
        form(
          "\u4E8B\u4EF6\u4E0E\u5173\u7CFB",
          {
            name: ["\u4E8B\u4EF6\u540D\u79F0", v?.fragment?.title ?? v?.id],
            at: ["\u6545\u4E8B\u65F6\u523B", String(v?.at ?? p.horizon)],
            track: ["\u6545\u4E8B\u7EBF", v?.fragment?.track ?? "\u4E3B\u7EBF"],
            actor: ["\u884C\u52A8\u4EBA", v?.actor],
            detail: ["\u4E8B\u4EF6\u5185\u5BB9", v?.fragment?.detail, 3],
            relation: ["\u5173\u7CFB\uFF0C\u4F8B\u5982 \u6C88\u6F84\uFF0C\u6C88\u821F\uFF0C\u7236\u5973", v?.fragment?.relation?.join("\uFF0C")],
            sets: ["\u6539\u53D8\u5C5E\u6027\uFF0C\u4F8B\u5982 \u4FE1\u4EF6=\u9646\u4E03", fmt(v?.sets)],
            after: ["\u524D\u56E0\u4E8B\u4EF6 ID\uFF0C\u9017\u53F7\u5206\u9694", v?.after?.join("\uFF0C")],
            to: [
              "\u901A\u77E5\u7ED9\u8C01\uFF0C\u9017\u53F7\u5206\u9694",
              v?.messages?.filter((m) => !m.memory).map((m) => m.to).join("\uFF0C")
            ],
            delay: ["\u5EF6\u8FDF\u65F6\u523B", String(v?.messages?.find((m) => !m.memory)?.delay ?? 0)]
          },
          (d) => change((c) => {
            const relation2 = d.relation ? split(d.relation) : void 0;
            const fragment2 = { title: d.name, track: d.track, detail: d.detail, relation: relation2 };
            const sets = v && d.sets === fmt(v.sets) ? v.sets : pairs(d.sets);
            const messages2 = split(d.to).map((to, i2) => {
              const same = v?.messages?.filter((m) => !m.memory && m.to === to);
              const prior = same?.[split(d.to).slice(0, i2).filter((t) => t === to).length];
              if (prior && prior.via !== "\u573A\u666F\u540C\u6B65") return prior;
              return { to, delay: Number(d.delay), via: "\u573A\u666F\u540C\u6B65", fragment: fragment2, believes: sets };
            });
            c.actions[i] = {
              ...v,
              id: v?.id ?? d.name,
              at: Number(d.at),
              actor: d.actor || void 0,
              after: split(d.after),
              fragment: fragment2,
              sets,
              messages: [...messages2, ...(v?.messages ?? []).filter((m) => m.memory)]
            };
            c.horizon = Math.max(c.horizon, Number(d.at));
          })
        );
      };
      var recollection = recollection2, action2 = action3;
      return el(
        "div",
        "cols",
        panel(
          bar(
            title("\u4E8B\u4EF6"),
            btn("\u6DFB\u52A0\u4E8B\u4EF6", () => action3(), "primary")
          ),
          ...p.actions.map(
            (v, i) => el(
              "div",
              "item",
              line(
                (v.fragment?.title ?? v.id) + " \xB7 T" + v.at,
                btn("\u7F16\u8F91", () => action3(i)),
                btn("\u6DFB\u52A0\u7ECF\u5386", () => recollection2(i)),
                remove("actions", i)
              ),
              hint("ID\u3000" + v.id),
              ...(v.messages ?? []).flatMap(
                (m, j) => m.memory ? [
                  line(
                    m.to + " \xB7 " + m.memory.note,
                    btn("\u7F16\u8F91\u7ECF\u5386", () => recollection2(i, j)),
                    btn("\u79FB\u9664\u7ECF\u5386", () => {
                      if (confirm("\u79FB\u9664\u8FD9\u6761\u6D88\u606F\u53CA\u968F\u9644\u7684\u7ECF\u5386\uFF1F"))
                        change((c) => {
                          c.actions[i].messages.splice(j, 1);
                        });
                    })
                  )
                ] : []
              ),
              details("\u6761\u4EF6\u4E0E\u6D88\u606F", v)
            )
          )
        ),
        panel(
          bar(
            title("\u5C5E\u6027\u4E0E\u53EF\u9009\u503C"),
            btn(
              "\u5B9A\u4E49\u5C5E\u6027",
              () => form(
                "\u5C5E\u6027",
                { key: ["\u540D\u79F0\uFF0C\u4F8B\u5982 \u822A\u9053"], values: ["\u6240\u6709\u53EF\u80FD\u503C\uFF0C\u4F8B\u5982 \u5F00\u653E\uFF0C\u5C01\u6E2F"] },
                (d) => change((c) => {
                  c.domains[d.key] = split(d.values);
                })
              )
            )
          ),
          hint("\u7528\u4E8B\u4EF6\u5199\u5165\u521D\u503C\u3002\u5C5E\u6027\u8868\u9650\u5B9A\u5141\u8BB8\u7684\u72B6\u6001\u3002"),
          ...Object.entries(p.domains).map(
            ([k, v]) => line(
              k + "\u3000" + v.join(" / "),
              btn(
                "\u4FEE\u6539",
                () => form(
                  k,
                  { values: ["\u53EF\u9009\u503C", v.join("\uFF0C")] },
                  (d) => change((c) => {
                    c.domains[k] = split(d.values);
                  })
                )
              )
            )
          ),
          title("\u5F53\u524D\u4E8B\u5B9E"),
          ...[...snapshot(log)].map(([k, v]) => bar(k, pill(String(v.value))))
        )
      );
    }
    if (tab2 === "\u884C\u52A8\u4E0E\u76EE\u6807") {
      let trustFields2 = function(t) {
        return {
          person: ["\u4FE1\u4EFB\u5BF9\u8C61\uFF0C\u53EF\u7559\u7A7A", t?.person],
          min: ["\u6700\u4F4E\u4FE1\u4EFB\uFF0C\u6574\u6570 -100 \u5230 100", t ? String(t.min) : ""]
        };
      }, gate2 = function(d) {
        if (!!d.person.trim() !== !!d.min.trim()) throw Error("\u8BF7\u540C\u65F6\u586B\u5199\u4FE1\u4EFB\u5BF9\u8C61\u548C\u6700\u4F4E\u4FE1\u4EFB");
        return d.person.trim() ? { person: d.person, min: Number(d.min) } : void 0;
      }, rule3 = function(i = p.rules.length) {
        const r = p.rules[i];
        form(
          "\u53EF\u7528\u884C\u52A8",
          {
            id: ["\u884C\u52A8\u540D", r?.id],
            actor: ["\u4EBA\u7269", r?.actor],
            needs: ["\u524D\u63D0\uFF0C\u4F8B\u5982 \u4F4D\u7F6E=\u5CB8\uFF0C\u6865=\u901A", fmt(r?.needs)],
            sets: ["\u7ED3\u679C\uFF0C\u4F8B\u5982 \u4F4D\u7F6E=\u5C9B", fmt(r?.sets)],
            ...trustFields2(r?.trust),
            cost: ["\u4EE3\u4EF7", String(r?.cost ?? 1)]
          },
          (d) => change((c) => {
            c.rules[i] = {
              ...r,
              id: d.id,
              actor: d.actor,
              needs: pairs(d.needs),
              sets: pairs(d.sets),
              trust: gate2(d),
              cost: Number(d.cost)
            };
          })
        );
      }, goal3 = function(i = p.goals.length) {
        const g = p.goals[i];
        form(
          "\u4EBA\u7269\u76EE\u6807",
          {
            id: ["\u76EE\u6807\u540D", g?.id],
            actor: ["\u4EBA\u7269", g?.actor],
            via: ["\u89E6\u53D1\u6E20\u9053\uFF0C\u7559\u7A7A\u6309\u65F6\u542F\u52A8", g?.trigger?.via],
            report: ["\u6D88\u606F\u9700\u5305\u542B\uFF0C\u4F8B\u5982 \u822A\u9053=\u5C01\u6E2F", fmt(g?.trigger?.believes)],
            ...trustFields2(g?.trust),
            withdraw: ["\u64A4\u9500\u6E20\u9053\uFF0C\u53EF\u7559\u7A7A", g?.withdraw?.via],
            when: ["\u64A4\u9500\u6D88\u606F\u9700\u5305\u542B", fmt(g?.withdraw?.believes)],
            motive: ["\u957F\u671F\u52A8\u673A\uFF0C\u53EF\u7559\u7A7A", g?.motive?.id],
            stage: ["\u9636\u6BB5\uFF0C\u4ECE 1 \u5F00\u59CB", String(g?.motive?.stage ?? 1)],
            thread: ["\u52A8\u673A\u6240\u5C5E\u6545\u4E8B\u7EBF", g?.motive?.thread],
            priority: ["\u4F18\u5148\u7EA7\uFF0C\u6570\u503C\u8D8A\u5927\u8D8A\u4F18\u5148", String(g?.priority ?? 0)],
            target: ["\u76EE\u6807\u72B6\u6001\uFF0C\u4F8B\u5982 \u4F4D\u7F6E=\u5C9B", fmt(g?.target)],
            at: ["\u5F00\u59CB", String(g?.at ?? p.horizon + 1)],
            until: ["\u622A\u6B62", String(g?.until ?? p.horizon + 5)]
          },
          (d) => change((c) => {
            if (d.report.trim() && !d.via.trim()) throw Error("\u8BF7\u586B\u5199\u89E6\u53D1\u6E20\u9053");
            if (d.when.trim() && !d.withdraw.trim()) throw Error("\u8BF7\u586B\u5199\u64A4\u9500\u6E20\u9053");
            c.goals[i] = {
              ...g,
              id: d.id,
              actor: d.actor,
              motive: d.motive.trim() ? { id: d.motive, stage: Number(d.stage), thread: d.thread } : void 0,
              priority: Number(d.priority),
              target: pairs(d.target),
              trust: gate2(d),
              withdraw: d.withdraw.trim() ? { via: d.withdraw, believes: pairs(d.when) } : void 0,
              trigger: d.via.trim() ? { via: d.via, believes: pairs(d.report) } : void 0,
              at: Number(d.at),
              until: Number(d.until)
            };
          })
        );
      };
      var trustFields = trustFields2, gate = gate2, rule2 = rule3, goal2 = goal3;
      return el(
        "div",
        "cols",
        panel(
          bar(
            title("\u957F\u671F\u76EE\u6807"),
            btn("\u6DFB\u52A0\u76EE\u6807", () => goal3())
          ),
          hint("\u4EBA\u7269\u53EA\u51ED\u6536\u5230\u7684\u6D88\u606F\u505A\u8BA1\u5212\u3002\u8BF7\u5728\u4E8B\u4EF6\u4E2D\u6307\u5B9A\u901A\u77E5\u5BF9\u8C61\uFF0C\u518D\u63A8\u8FDB\u65F6\u95F4\u3002"),
          ...p.goals.map(
            (g, i) => el(
              "div",
              "item",
              line(
                g.actor + " \xB7 " + g.id,
                btn("\u7F16\u8F91", () => goal3(i)),
                btn(g.paused ? "\u6062\u590D" : "\u6682\u505C", () => change((c) => c.goals[i].paused = !g.paused)),
                remove("goals", i)
              ),
              details("\u4E0B\u4E00\u6B65", plan(p, s.events, g, p.horizon + 1))
            )
          ),
          ...s.waiting.map((w) => details("\u7B49\u5F85\u3000" + w.id, w.issues))
        ),
        panel(
          bar(
            title("\u53EF\u7528\u884C\u52A8"),
            btn("\u6DFB\u52A0\u884C\u52A8", () => rule3())
          ),
          ...p.rules.map(
            (r, i) => el(
              "div",
              "item",
              line(
                r.actor + " \xB7 " + r.id,
                btn("\u7F16\u8F91", () => rule3(i)),
                remove("rules", i)
              ),
              hint(fmt(r.needs) + " \u2192 " + fmt(r.sets))
            )
          )
        )
      );
    }
    if (tab2 === "\u4F0F\u7B14") {
      let edit6 = function(i = p.promises.length) {
        const r = p.promises[i], fields5 = { question: ["\u8BFB\u8005\u95EE\u9898", r?.question] };
        const choices = p.passages.map((v, j) => [v.id, String(j + 1) + "\u3000" + v.text.slice(0, 28)]);
        const points = r ? r.evidence : [null];
        const anchors2 = [
          ["seed", "\u94FA\u57AB", r?.seed],
          ...points.map((v, j) => ["point" + j, "\u8BC1\u636E " + (j + 1), v]),
          ["payoff", "\u5151\u73B0", r?.payoff]
        ];
        for (const [k, label3, a] of anchors2) {
          fields5[k] = [label3 + "\u6BB5\u843D", a?.passage ?? "", [["", "\u672A\u6307\u5B9A"], ...choices]];
          fields5[k + "Quote"] = ["\u539F\u6587\u6458\u5F55", a?.quote];
        }
        fields5.earliest = ["\u6700\u65E9\u56DE\u6536\u6BB5\u5E8F", String(r?.earliest ?? 1)];
        fields5.due = ["\u9884\u8BA1\u56DE\u6536\u6BB5\u5E8F", String(r?.due ?? p.passages.length + 2)];
        form(
          "\u4F0F\u7B14",
          fields5,
          (d) => change((c) => {
            const anchor2 = (k) => {
              const v = p.passages.find((x) => x.id === d[k]);
              if (!v || !d[k + "Quote"] || !v.text.includes(d[k + "Quote"]))
                throw Error("\u8BF7\u7ED1\u5B9A\u6BB5\u843D\u5E76\u586B\u5199\u5BF9\u5E94\u539F\u6587");
              return { passage: v.id, version: v.version, quote: d[k + "Quote"] };
            };
            c.promises[i] = {
              question: d.question,
              seed: anchor2("seed"),
              evidence: points.map((_, j) => d["point" + j] ? anchor2("point" + j) : null),
              payoff: d.payoff ? anchor2("payoff") : void 0,
              earliest: Number(d.earliest),
              due: Number(d.due)
            };
          })
        );
      };
      var edit5 = edit6;
      return panel(
        bar(
          title("\u4F0F\u7B14\u4E0E\u5151\u73B0"),
          btn("\u6DFB\u52A0\u4F0F\u7B14", () => edit6())
        ),
        ...p.promises.map(
          (v, i) => el(
            "div",
            "item",
            line(
              v.question,
              pill(s.review.promises[i]?.state ?? "\u5F85\u590D\u6838"),
              btn("\u590D\u6838", () => edit6(i)),
              btn("\u65B0\u589E\u8BC1\u636E\u4F4D", () => change((c) => c.promises[i].evidence.push(null))),
              remove("promises", i)
            ),
            ...p.passages.filter((x) => s.review.promises[i]?.anchors.includes(x.event)).map((x) => hint(x.text.slice(0, 130)))
          )
        )
      );
    }
    return library(p, s, change, remove);
  }

  // src/studio/main.ts
  var position = cursor();
  var view = {};
  var inspecting = false;
  var stored = null;
  var unsaved = false;
  function rememberPosition() {
    if (book) sessionStorage.setItem("write-" + book, JSON.stringify(position));
  }
  window.addEventListener("pagehide", rememberPosition);
  window.addEventListener("beforeunload", (e) => {
    if (unsaved) {
      e.preventDefault();
      e.returnValue = true;
    }
  });
  var app = document.querySelector("#app");
  var uuid = () => crypto.randomUUID();
  var list2 = [];
  var current;
  var project;
  var original;
  var book = "";
  var base = 0;
  var tab = "\u624B\u7A3F";
  var dirty = false;
  async function api(cmd) {
    const response = await fetch("/world", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cmd)
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error);
    return data;
  }
  var read3 = async (request) => (await api({ op: "read", request })).project;
  var refresh = async () => {
    list2 = await api({ op: "list" });
  };
  var latest = (key2) => list2.find((e) => e.book === key2 && e.status === "accepted");
  function cache() {
    const key2 = "world-draft-" + book;
    if (localStorage.getItem(key2) !== stored) throw Error("\u53E6\u4E00\u7A97\u53E3\u4FEE\u6539\u4E86\u8349\u7A3F\uFF0C\u8BF7\u5BFC\u51FA\u5DE5\u7A0B\u540E\u91CD\u65B0\u8F7D\u5165");
    const next = dirty ? JSON.stringify({ project, base }) : null;
    if (next) localStorage.setItem(key2, next);
    else localStorage.removeItem(key2);
    stored = next;
    unsaved = false;
  }
  function draft(p) {
    const old = { project, dirty, current };
    project = evaluate(p).project;
    dirty = true;
    current = void 0;
    try {
      cache();
    } catch (e) {
      ;
      ({ project, dirty, current } = old);
      throw e;
    }
    draw();
  }
  async function open(key2, revision) {
    if (unsaved) throw Error("\u8BF7\u5148\u5BFC\u51FA\u5DE5\u7A0B\u5E76\u89E3\u51B3\u8349\u7A3F\u4FDD\u5B58\u95EE\u9898");
    const head = latest(key2);
    const entry = revision ?? head ?? list2.find((e) => e.book === key2);
    const data = localStorage.getItem("world-draft-" + key2);
    const saved = !revision && data ? JSON.parse(data) : null;
    const next = saved?.project ?? (entry && await read3(entry.request));
    if (!next) return;
    const baseline = head ? await read3(head.request) : void 0;
    if (book !== key2) {
      rememberPosition();
      position = { ...cursor(), ...JSON.parse(sessionStorage.getItem("write-" + key2) ?? "{}") };
      view = {};
    }
    stored = data;
    inspecting = !!revision || !saved && entry?.status !== "accepted";
    book = key2;
    project = next;
    base = saved?.base ?? (head ? head.base + 1 : 0);
    original = baseline;
    dirty = !!saved;
    current = dirty ? void 0 : entry;
    tab = inspecting ? "\u7248\u672C" : "\u624B\u7A3F";
    localStorage.setItem("last-world", book);
    draw();
  }
  function create(p) {
    if (unsaved) throw Error("\u8BF7\u5148\u5BFC\u51FA\u5F53\u524D\u5DE5\u7A0B\u5E76\u89E3\u51B3\u8349\u7A3F\u4FDD\u5B58\u95EE\u9898");
    rememberPosition();
    const valid = evaluate(p).project;
    position = cursor();
    view = {};
    inspecting = false;
    stored = null;
    unsaved = false;
    book = uuid();
    base = 0;
    original = void 0;
    tab = "\u624B\u7A3F";
    localStorage.setItem("last-world", book);
    draft(valid);
  }
  function start() {
    form(
      "\u65B0\u5EFA\u4E16\u754C",
      {
        name: ["\u4E16\u754C\u540D\u79F0"],
        mode: [
          "\u8D77\u70B9",
          "blank",
          [
            ["blank", "\u7A7A\u767D\u4E16\u754C"],
            ["harbor", "\u6F6E\u6C50\u6765\u4FE1 \xB7 \u6E2F\u53E3"],
            ["stage", "\u5267\u56E2 \xB7 \u8BEF\u4F20"]
          ]
        ]
      },
      ({ name: name4, mode }) => {
        const p = blank(name4);
        if (mode === "harbor") {
          const s = livingHarbor(), w = edition(s, true);
          Object.assign(p, s, { world: name4, horizon: 8, passages: w.passages, promises: w.promises });
        }
        if (mode === "stage") Object.assign(p, theatre(), { world: name4, horizon: 6 });
        create(p);
      },
      "\u5F00\u59CB\u521B\u4F5C"
    );
  }
  function download(filename, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
  }
  function importBook() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async () => {
      try {
        if (input.files?.length) create(JSON.parse(await input.files[0].text()));
      } catch (e) {
        notify(e);
      }
    };
    input.click();
  }
  function submit() {
    if (unsaved || localStorage.getItem("world-draft-" + book) !== stored)
      throw Error("\u8349\u7A3F\u6709\u51B2\u7A81\uFF0C\u8BF7\u5148\u5BFC\u51FA\u5DE5\u7A0B\u4FDD\u7559\u526F\u672C");
    if (base !== (latest(book) ? latest(book).base + 1 : 0)) throw Error("\u7248\u672C\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u53E6\u5B58\u5206\u652F\u540E\u7EE7\u7EED");
    const request = uuid();
    form(
      "\u63D0\u4EA4\u5F85\u5BA1\u7248\u672C",
      { label: ["\u53D8\u66F4\u8BF4\u660E", "\u7B2C " + (base + 1) + " \u7248"] },
      async ({ label: label3 }) => {
        const result = await api({ op: "propose", project, book, base, label: label3, request });
        dirty = false;
        cache();
        await refresh();
        await open(book, result);
      },
      "\u4FDD\u5B58\u63D0\u6848"
    );
  }
  async function decide(approve) {
    await api({ op: "decide", request: current.request, approve });
    await refresh();
    if (!approve && !latest(book) && !stored) {
      inspecting = false;
      dirty = true;
      current = void 0;
      cache();
      draw();
    } else await open(book);
    notify(approve ? "\u5DF2\u91C7\u7EB3\u5E76\u4FDD\u5B58\u5230\u672C\u5730\u9879\u76EE\u5E93" : "\u5DF2\u62D2\u7EDD\uFF0C\u6B63\u53F2\u4FDD\u6301\u539F\u6837");
  }
  function versions() {
    const head = latest(book);
    const version3 = head ? head.base + 1 : 0;
    const stale = current?.status === "pending" && current.base !== version3;
    const next = evaluate(project);
    const before = original ? evaluate(original) : void 0;
    const review = panel(
      title("\u7248\u672C\u5DEE\u5F02"),
      hint(
        "\u6B63\u53F2 v" + version3 + " \u5BF9\u6BD4 " + (current?.label ?? "\u672C\u673A\u8349\u7A3F") + " \xB7 \u57FA\u4E8E v" + (current?.base ?? base) + "\u3002\u91C7\u7EB3\u5C06\u540C\u65F6\u5199\u5165\u624B\u7A3F\u4E0E\u4E16\u754C\u3002"
      )
    );
    if (stale) review.append(el("p", "notice", "\u6B63\u53F2\u5DF2\u7ECF\u66F4\u65B0\uFF0C\u65E7\u63D0\u6848\u65E0\u6CD5\u91C7\u7EB3\u3002\u53EF\u4ECE\u9879\u76EE\u83DC\u5355\u53E6\u5B58\u5206\u652F\u3002"));
    if (inspecting && !stored && current?.status !== "accepted" && current?.base === version3)
      review.append(
        btn("\u590D\u5236\u4E3A\u53EF\u7F16\u8F91\u8349\u7A3F", () => {
          inspecting = false;
          tab = "\u624B\u7A3F";
          draft(project);
        })
      );
    if (current?.status === "pending")
      review.append(
        bar(
          btn("\u62D2\u7EDD\u63D0\u6848", () => decide(false)),
          ...stale || next.review.stale.length ? [] : [btn("\u91C7\u7EB3\u6B64\u7248\u672C", () => decide(true), "primary")]
        )
      );
    review.append(consequences(before, next));
    const positions = new Map(original?.passages.map((p, i) => [p.id, i]));
    const passages = new Map(original?.passages.map((p) => [p.id, p]));
    for (const [i, p] of project.passages.entries()) {
      const old = passages.get(p.id);
      passages.delete(p.id);
      if (old?.text === p.text) {
        const fields5 = [
          ...old.chapter !== p.chapter ? ["\u7AE0\u8282"] : [],
          ...old.event !== p.event ? ["\u4E8B\u4EF6\u4F9D\u636E"] : [],
          ...positions.get(old.id) !== i ? ["\u987A\u5E8F"] : [],
          ...JSON.stringify(old.reveals) !== JSON.stringify(p.reveals) ? ["\u62AB\u9732"] : []
        ];
        if (fields5.length) review.append(hint(fields5.join("\u3001") + "\u53D8\u5316 \xB7 " + p.text.slice(0, 40)));
        continue;
      }
      review.append(
        stack(
          pill((p.chapter ?? "\u6B63\u6587") + " \xB7 " + (old ? "\u6539\u5199" : "\u65B0\u589E")),
          ...old ? [el("p", "removed", old.text)] : [],
          el("p", "inserted", p.text)
        )
      );
    }
    for (const old of passages.values()) review.append(el("p", "removed", "\u79FB\u9664\u3000" + old.text));
    for (const key2 of Object.keys(project)) {
      const now = project[key2], old = original?.[key2];
      if (JSON.stringify(now) !== JSON.stringify(old))
        review.append(details("\u5DF2\u53D8\u66F4 \xB7 " + key2, { \u539F\u7248: old, \u65B0\u7248: now }));
    }
    const items = list2.filter((e) => e.book === book).map(
      (e) => btn(
        (e.status === "pending" ? "\u5F85\u5BA1" : e.status === "accepted" ? "\u5DF2\u91C7\u7EB3" : "\u5DF2\u62D2\u7EDD") + " \xB7 " + e.label + " \xB7 " + e.created,
        () => open(book, e),
        e.request === current?.request ? "active" : ""
      )
    );
    return el(
      "div",
      "cols",
      review,
      panel(
        bar(
          title("\u5386\u53F2\u4E0E\u5F85\u5BA1"),
          btn("\u5237\u65B0", async () => {
            await refresh();
            if (inspecting && current) {
              await open(
                book,
                list2.find((e) => e.request === current?.request)
              );
              return;
            }
            const head2 = latest(book);
            original = head2 ? await read3(head2.request) : void 0;
            draw();
          })
        ),
        ...items
      )
    );
  }
  function draw() {
    const drafts = Object.keys(localStorage).filter((k) => k.startsWith("world-draft-")).map((k) => [k.slice(12), JSON.parse(localStorage[k]).project.world + " \xB7 \u8349\u7A3F"]);
    const books = /* @__PURE__ */ new Map();
    for (const entry of list2) if (!books.has(entry.book)) books.set(entry.book, entry.world);
    for (const [k, n] of drafts) books.set(k, n);
    const header = el(
      "header",
      "",
      el("strong", "", "\u4E16\u754C\u624B\u8BB0"),
      select([...books], book, (v) => open(v).catch(notify)),
      btn("\u65B0\u5EFA\u4E16\u754C", start),
      btn("\u5BFC\u5165 JSON", importBook)
    );
    const main = el("main");
    app.replaceChildren(header, main);
    if (!book) {
      main.append(
        el(
          "div",
          "intro",
          el("span", "", "WORLD ENGINE\u3000 /\u3000AUTHOR STUDIO"),
          el("h1", "", "\u4ECE\u4E00\u53E5\u8BBE\u5B9A\uFF0C\u5199\u51FA\u4E00\u4E2A\u4E16\u754C"),
          el("p", "", "\u5EFA\u7ACB\u4EBA\u7269\u4E0E\u4E8B\u4EF6\uFF0C\u8BD5\u6F14\u4ED6\u4EEC\u5728\u573A\u5916\u7684\u9009\u62E9\u3002\u7528\u65F6\u95F4\u7EBF\u8FFD\u6EAF\u540E\u679C\uFF0C\u56DE\u5230\u6B63\u6587\u6536\u675F\u4F0F\u7B14\u3002"),
          row(btn("\u521B\u5EFA\u7B2C\u4E00\u672C\u4E66", start), btn("\u5BFC\u5165\u5DF2\u6709\u5DE5\u7A0B", importBook))
        )
      );
      return;
    }
    const sim = evaluate(project);
    const pending = list2.filter((e) => e.book === book && e.status === "pending").length;
    const tabs = ["\u4E16\u754C\u56FE\u8C31", "\u4E16\u754C\u8BBE\u5B9A", "\u884C\u52A8\u4E0E\u76EE\u6807", "\u4F0F\u7B14", "\u7D20\u6750"];
    const change = (fn) => {
      const copy = structuredClone(project);
      fn(copy);
      draft(copy);
    };
    const note = el(
      "span",
      "save",
      unsaved ? "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u5BFC\u51FA\u5DE5\u7A0B" : dirty ? "\u5DF2\u5B58\u672C\u673A" : current?.status === "pending" ? "\u5F85\u5BA1" : inspecting ? "\u53EA\u8BFB" : "\u6B63\u53F2"
    );
    note.setAttribute("role", "status");
    const menu = el(
      "details",
      "menu",
      el("summary", "", "\u9879\u76EE"),
      stack(
        ...Array.from(header.querySelectorAll("button")),
        btn("\u6E05\u9664 DSH \u9009\u6BB5", async () => {
          await api({ op: "focus", book, target: null });
          notify("\u5DF2\u6E05\u9664\u672C\u4E66\u7684 DSH \u9009\u6BB5");
        }),
        btn(
          "\u53E6\u5B58\u5206\u652F",
          () => form(
            "\u4ECE\u6B64\u5904\u53E6\u5EFA\u526F\u672C",
            { name: ["\u5206\u652F\u540D\u79F0"] },
            (d) => create({ ...project, branch: d.name, world: project.world + " \xB7 " + d.name })
          )
        ),
        btn("\u5BFC\u51FA\u5DE5\u7A0B", () => download(project.world + ".json", JSON.stringify(project, null, 2)))
      )
    );
    const go = async (t) => {
      if (t === "\u7248\u672C") {
        await refresh();
        const latestVersion = latest(book);
        original = latestVersion ? await read3(latestVersion.request) : void 0;
      } else if (inspecting) {
        await open(book);
        if (inspecting) return;
      }
      tab = t;
      draw();
    };
    const area = (name4, t, active2) => btn(name4, () => go(t), active2 ? "active" : "");
    header.append(
      row(
        area("\u5199\u4F5C", "\u624B\u7A3F", tab === "\u624B\u7A3F"),
        area("\u4E16\u754C", "\u4E16\u754C\u56FE\u8C31", tabs.includes(tab)),
        area("\u5BA1\u9605" + (pending ? " " + pending : ""), "\u7248\u672C", tab === "\u7248\u672C")
      ),
      menu
    );
    main.append(
      bar(
        row(hint(project.branch + " \xB7 \u57FA\u7EBF v" + base), note),
        row(
          ...inspecting ? [btn("\u8FD4\u56DE\u5DE5\u4F5C\u7A3F", () => open(book))] : [btn("\u8BD5\u6F14", () => trial(sim, draft)), btn("\u63D0\u4EA4\u5BA1\u6838", submit, "primary")]
        )
      )
    );
    if (tabs.includes(tab))
      main.append(
        el(
          "nav",
          "",
          ...tabs.map((t) => area(t, t, t === tab)),
          btn(
            "\u63A8\u8FDB\u81F3 T" + project.horizon,
            () => form("\u8BBE\u5B9A\u63A8\u6F14\u65F6\u523B", { time: ["\u76EE\u6807\u65F6\u523B", String(project.horizon + 1)] }, (d) => {
              view.time = Number(d.time);
              change((c) => c.horizon = Number(d.time));
            })
          )
        )
      );
    if (!inspecting && base !== (latest(book) ? latest(book).base + 1 : 0))
      main.append(el("p", "notice", "\u6B63\u53F2\u5DF2\u66F4\u65B0\u3002\u8BF7\u5728\u9879\u76EE\u83DC\u5355\u53E6\u5B58\u5206\u652F\uFF0C\u4FDD\u7559\u5F53\u524D\u8349\u7A3F\u540E\u518D\u6BD4\u8F83\u3002"));
    if (sim.review.stale.length)
      main.append(el("p", "notice", sim.review.stale.length + " \u6BB5\u5931\u53BB\u4E8B\u4EF6\u4F9D\u636E\uFF0C\u8BF7\u5728\u5BA1\u9605\u4E2D\u67E5\u770B\u539F\u53E5"));
    if (tab === "\u7248\u672C") main.append(versions());
    else if (tab === "\u4E16\u754C\u56FE\u8C31")
      main.append(
        atlas(
          sim,
          (id2) => {
            if (position.id !== id2) Object.assign(position, { id: id2, start: 0, end: 0 });
            tab = "\u624B\u7A3F";
            draw();
          },
          view
        )
      );
    else if (tab === "\u624B\u7A3F")
      main.append(
        writing(
          project,
          sim,
          position,
          () => {
            dirty = true;
            current = void 0;
            try {
              cache();
              note.textContent = "\u5DF2\u5B58\u672C\u673A";
            } catch (e) {
              unsaved = true;
              note.textContent = "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u5BFC\u51FA\u5DE5\u7A0B";
              notify(e);
            }
          },
          draw,
          (i) => editors(tab, project, sim, change, download, i),
          (key2, time4) => {
            view = { time: time4, key: key2 };
            tab = "\u4E16\u754C\u56FE\u8C31";
            draw();
          },
          () => dirty ? void 0 : base,
          async (passage2, start2, end, actor) => {
            await api({ op: "focus", book, target: { passage: passage2, start: start2, end, base, actor } });
            notify(
              "\u672C\u4E66\u5DF2\u6307\u5B9A DSH \u9009\u6BB5\u3002\u8BF7\u5728\u7ED1\u5B9A\u672C\u4E66\u7684\u4F5C\u8005\u5BF9\u8BDD\u4E2D\u8BF4\u300C\u4F7F\u7528\u5DE5\u4F5C\u53F0\u9009\u6BB5\u300D" + (actor ? "\uFF0C\u4EC5\u8BFB\u53D6" + actor + "\u7684\u89C2\u5BDF" : "")
            );
          }
        )
      );
    else main.append(editors(tab, project, sim, change, download));
    menu.querySelector(".stack").append(
      ...inspecting ? [] : [
        btn(
          "\u7F16\u8F91\u5DE5\u7A0B JSON",
          () => form(
            "\u9AD8\u7EA7\u7F16\u8F91",
            { json: ["\u6240\u6709\u5B57\u6BB5", JSON.stringify(project, null, 2), 18] },
            (d) => draft(JSON.parse(d.json))
          )
        )
      ],
      btn("\u590D\u5236\u9879\u76EE ID", () => navigator.clipboard.writeText(book)),
      btn("\u91CD\u65B0\u8F7D\u5165", async () => {
        await refresh();
        await open(book);
      })
    );
  }
  async function init() {
    await refresh();
    const key2 = localStorage.getItem("last-world");
    if (key2 && (list2.some((e) => e.book === key2) || localStorage.getItem("world-draft-" + key2))) await open(key2);
    else if (list2.length) await open(list2[0].book);
    else draw();
  }
  init().catch(notify);
})();
