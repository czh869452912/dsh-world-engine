"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name6 in all)
      __defProp(target, name6, { get: all[name6], enumerable: true });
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
      for (const key3 in object) {
        if (Object.prototype.hasOwnProperty.call(object, key3)) {
          keys.push(key3);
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
        const key3 = await pair.key;
        const value3 = await pair.value;
        syncPairs.push({
          key: key3,
          value: value3
        });
      }
      return _ParseStatus.mergeObjectSync(status3, syncPairs);
    }
    static mergeObjectSync(status3, pairs2) {
      const finalObject = {};
      for (const pair of pairs2) {
        const { key: key3, value: value3 } = pair;
        if (key3.status === "aborted")
          return INVALID;
        if (value3.status === "aborted")
          return INVALID;
        if (key3.status === "dirty")
          status3.dirty();
        if (value3.status === "dirty")
          status3.dirty();
        if (key3.value !== "__proto__" && (typeof value3.value !== "undefined" || pair.alwaysSet)) {
          finalObject[key3.value] = value3.value;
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
    constructor(parent, value3, path, key3) {
      this._cachedPath = [];
      this.parent = parent;
      this.data = value3;
      this._path = path;
      this._key = key3;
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
  var handleResult = (ctx, result2) => {
    if (isValid(result2)) {
      return { success: true, data: result2.value };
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
      const result2 = this._parse(input);
      if (isAsync(result2)) {
        throw new Error("Synchronous parse encountered promise.");
      }
      return result2;
    }
    _parseAsync(input) {
      const result2 = this._parse(input);
      return Promise.resolve(result2);
    }
    parse(data, params) {
      const result2 = this.safeParse(data, params);
      if (result2.success)
        return result2.data;
      throw result2.error;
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
      const result2 = this._parseSync({ data, path: ctx.path, parent: ctx });
      return handleResult(ctx, result2);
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
          const result2 = this._parseSync({ data, path: [], parent: ctx });
          return isValid(result2) ? {
            value: result2.value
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
      return this._parseAsync({ data, path: [], parent: ctx }).then((result2) => isValid(result2) ? {
        value: result2.value
      } : {
        issues: ctx.common.issues
      });
    }
    async parseAsync(data, params) {
      const result2 = await this.safeParseAsync(data, params);
      if (result2.success)
        return result2.data;
      throw result2.error;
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
      const result2 = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
      return handleResult(ctx, result2);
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
        const result2 = check2(val);
        const setError = () => ctx.addIssue({
          code: ZodIssueCode.custom,
          ...getIssueProperties(val)
        });
        if (typeof Promise !== "undefined" && result2 instanceof Promise) {
          return result2.then((data) => {
            if (!data) {
              setError();
              return false;
            } else {
              return true;
            }
          });
        }
        if (!result2) {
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
        })).then((result3) => {
          return ParseStatus.mergeArray(status3, result3);
        });
      }
      const result2 = [...ctx.data].map((item, i) => {
        return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      });
      return ParseStatus.mergeArray(status3, result2);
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
  ZodArray.create = (schema3, params) => {
    return new ZodArray({
      type: schema3,
      minLength: null,
      maxLength: null,
      exactLength: null,
      typeName: ZodFirstPartyTypeKind.ZodArray,
      ...processCreateParams(params)
    });
  };
  function deepPartialify(schema3) {
    if (schema3 instanceof ZodObject) {
      const newShape = {};
      for (const key3 in schema3.shape) {
        const fieldSchema = schema3.shape[key3];
        newShape[key3] = ZodOptional.create(deepPartialify(fieldSchema));
      }
      return new ZodObject({
        ...schema3._def,
        shape: () => newShape
      });
    } else if (schema3 instanceof ZodArray) {
      return new ZodArray({
        ...schema3._def,
        type: deepPartialify(schema3.element)
      });
    } else if (schema3 instanceof ZodOptional) {
      return ZodOptional.create(deepPartialify(schema3.unwrap()));
    } else if (schema3 instanceof ZodNullable) {
      return ZodNullable.create(deepPartialify(schema3.unwrap()));
    } else if (schema3 instanceof ZodTuple) {
      return ZodTuple.create(schema3.items.map((item) => deepPartialify(item)));
    } else {
      return schema3;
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
      const shape4 = this._def.shape();
      const keys = util.objectKeys(shape4);
      this._cached = { shape: shape4, keys };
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
      const { shape: shape4, keys: shapeKeys } = this._getCached();
      const extraKeys = [];
      if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
        for (const key3 in ctx.data) {
          if (!shapeKeys.includes(key3)) {
            extraKeys.push(key3);
          }
        }
      }
      const pairs2 = [];
      for (const key3 of shapeKeys) {
        const keyValidator = shape4[key3];
        const value3 = ctx.data[key3];
        pairs2.push({
          key: { status: "valid", value: key3 },
          value: keyValidator._parse(new ParseInputLazyPath(ctx, value3, ctx.path, key3)),
          alwaysSet: key3 in ctx.data
        });
      }
      if (this._def.catchall instanceof ZodNever) {
        const unknownKeys = this._def.unknownKeys;
        if (unknownKeys === "passthrough") {
          for (const key3 of extraKeys) {
            pairs2.push({
              key: { status: "valid", value: key3 },
              value: { status: "valid", value: ctx.data[key3] }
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
        for (const key3 of extraKeys) {
          const value3 = ctx.data[key3];
          pairs2.push({
            key: { status: "valid", value: key3 },
            value: catchall._parse(
              new ParseInputLazyPath(ctx, value3, ctx.path, key3)
              //, ctx.child(key), value, getParsedType(value)
            ),
            alwaysSet: key3 in ctx.data
          });
        }
      }
      if (ctx.common.async) {
        return Promise.resolve().then(async () => {
          const syncPairs = [];
          for (const pair of pairs2) {
            const key3 = await pair.key;
            const value3 = await pair.value;
            syncPairs.push({
              key: key3,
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
    setKey(key3, schema3) {
      return this.augment({ [key3]: schema3 });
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
      const shape4 = {};
      for (const key3 of util.objectKeys(mask)) {
        if (mask[key3] && this.shape[key3]) {
          shape4[key3] = this.shape[key3];
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => shape4
      });
    }
    omit(mask) {
      const shape4 = {};
      for (const key3 of util.objectKeys(this.shape)) {
        if (!mask[key3]) {
          shape4[key3] = this.shape[key3];
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => shape4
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
      for (const key3 of util.objectKeys(this.shape)) {
        const fieldSchema = this.shape[key3];
        if (mask && !mask[key3]) {
          newShape[key3] = fieldSchema;
        } else {
          newShape[key3] = fieldSchema.optional();
        }
      }
      return new _ZodObject({
        ...this._def,
        shape: () => newShape
      });
    }
    required(mask) {
      const newShape = {};
      for (const key3 of util.objectKeys(this.shape)) {
        if (mask && !mask[key3]) {
          newShape[key3] = this.shape[key3];
        } else {
          const fieldSchema = this.shape[key3];
          let newField = fieldSchema;
          while (newField instanceof ZodOptional) {
            newField = newField._def.innerType;
          }
          newShape[key3] = newField;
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
  ZodObject.create = (shape4, params) => {
    return new ZodObject({
      shape: () => shape4,
      unknownKeys: "strip",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  ZodObject.strictCreate = (shape4, params) => {
    return new ZodObject({
      shape: () => shape4,
      unknownKeys: "strict",
      catchall: ZodNever.create(),
      typeName: ZodFirstPartyTypeKind.ZodObject,
      ...processCreateParams(params)
    });
  };
  ZodObject.lazycreate = (shape4, params) => {
    return new ZodObject({
      shape: shape4,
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
        for (const result2 of results) {
          if (result2.result.status === "valid") {
            return result2.result;
          }
        }
        for (const result2 of results) {
          if (result2.result.status === "dirty") {
            ctx.common.issues.push(...result2.ctx.common.issues);
            return result2.result;
          }
        }
        const unionErrors = results.map((result2) => new ZodError(result2.ctx.common.issues));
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
          const result2 = option._parseSync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          });
          if (result2.status === "valid") {
            return result2;
          } else if (result2.status === "dirty" && !dirty2) {
            dirty2 = { result: result2, ctx: childCtx };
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
      const sharedKeys = util.objectKeys(a).filter((key3) => bKeys.indexOf(key3) !== -1);
      const newObj = { ...a, ...b };
      for (const key3 of sharedKeys) {
        const sharedValue = mergeValues(a[key3], b[key3]);
        if (!sharedValue.valid) {
          return { valid: false };
        }
        newObj[key3] = sharedValue.data;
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
        const schema3 = this._def.items[itemIndex] || this._def.rest;
        if (!schema3)
          return null;
        return schema3._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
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
      for (const key3 in ctx.data) {
        pairs2.push({
          key: keyType._parse(new ParseInputLazyPath(ctx, key3, ctx.path, key3)),
          value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key3], ctx.path, key3)),
          alwaysSet: key3 in ctx.data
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
      const pairs2 = [...ctx.data.entries()].map(([key3, value3], index) => {
        return {
          key: keyType._parse(new ParseInputLazyPath(ctx, key3, ctx.path, [index, "key"])),
          value: valueType._parse(new ParseInputLazyPath(ctx, value3, ctx.path, [index, "value"]))
        };
      });
      if (ctx.common.async) {
        const finalMap = /* @__PURE__ */ new Map();
        return Promise.resolve().then(async () => {
          for (const pair of pairs2) {
            const key3 = await pair.key;
            const value3 = await pair.value;
            if (key3.status === "aborted" || value3.status === "aborted") {
              return INVALID;
            }
            if (key3.status === "dirty" || value3.status === "dirty") {
              status3.dirty();
            }
            finalMap.set(key3.value, value3.value);
          }
          return { status: status3.value, value: finalMap };
        });
      } else {
        const finalMap = /* @__PURE__ */ new Map();
        for (const pair of pairs2) {
          const key3 = pair.key;
          const value3 = pair.value;
          if (key3.status === "aborted" || value3.status === "aborted") {
            return INVALID;
          }
          if (key3.status === "dirty" || value3.status === "dirty") {
            status3.dirty();
          }
          finalMap.set(key3.value, value3.value);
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
          const result2 = await Reflect.apply(fn, this, parsedArgs);
          const parsedReturns = await me._def.returns._def.type.parseAsync(result2, params).catch((e) => {
            error.addIssue(makeReturnsIssue(result2, e));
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
          const result2 = Reflect.apply(fn, this, parsedArgs.data);
          const parsedReturns = me._def.returns.safeParse(result2, params);
          if (!parsedReturns.success) {
            throw new ZodError([makeReturnsIssue(result2, parsedReturns.error)]);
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
  ZodPromise.create = (schema3, params) => {
    return new ZodPromise({
      type: schema3,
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
            const result2 = await this._def.schema._parseAsync({
              data: processed2,
              path: ctx.path,
              parent: ctx
            });
            if (result2.status === "aborted")
              return INVALID;
            if (result2.status === "dirty")
              return DIRTY(result2.value);
            if (status3.value === "dirty")
              return DIRTY(result2.value);
            return result2;
          });
        } else {
          if (status3.value === "aborted")
            return INVALID;
          const result2 = this._def.schema._parseSync({
            data: processed,
            path: ctx.path,
            parent: ctx
          });
          if (result2.status === "aborted")
            return INVALID;
          if (result2.status === "dirty")
            return DIRTY(result2.value);
          if (status3.value === "dirty")
            return DIRTY(result2.value);
          return result2;
        }
      }
      if (effect2.type === "refinement") {
        const executeRefinement = (acc) => {
          const result2 = effect2.refinement(acc, checkCtx);
          if (ctx.common.async) {
            return Promise.resolve(result2);
          }
          if (result2 instanceof Promise) {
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
          const result2 = effect2.transform(base2.value, checkCtx);
          if (result2 instanceof Promise) {
            throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
          }
          return { status: status3.value, value: result2 };
        } else {
          return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base2) => {
            if (!isValid(base2))
              return INVALID;
            return Promise.resolve(effect2.transform(base2.value, checkCtx)).then((result2) => ({
              status: status3.value,
              value: result2
            }));
          });
        }
      }
      util.assertNever(effect2);
    }
  };
  ZodEffects.create = (schema3, effect2, params) => {
    return new ZodEffects({
      schema: schema3,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: effect2,
      ...processCreateParams(params)
    });
  };
  ZodEffects.createWithPreprocess = (preprocess, schema3, params) => {
    return new ZodEffects({
      schema: schema3,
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
      const result2 = this._def.innerType._parse({
        data: newCtx.data,
        path: newCtx.path,
        parent: {
          ...newCtx
        }
      });
      if (isAsync(result2)) {
        return result2.then((result3) => {
          return {
            status: "valid",
            value: result3.status === "valid" ? result3.value : this._def.catchValue({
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
          value: result2.status === "valid" ? result2.value : this._def.catchValue({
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
      const result2 = this._def.innerType._parse(input);
      const freeze = (data) => {
        if (isValid(data)) {
          data.value = Object.freeze(data.value);
        }
        return data;
      };
      return isAsync(result2) ? result2.then((data) => freeze(data)) : freeze(result2);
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
  var canAffiliate = (r) => r.to.startsWith("faction:") && /^(character|faction):/.test(r.from);
  var affiliation = (r) => canAffiliate(r) && (r.membership ?? /^(成员|隶属|所属|隶属于|下属)$/.test(r.label));
  var kinds = Object.keys(templates);
  var unknownField = "\u5F85\u5B9A";
  var fieldLimit = 32;
  var orderedProfile = (profile2) => profile2 && Object.fromEntries(
    Object.keys(profile2).sort().map((key3) => [key3, profile2[key3]])
  );
  var validField = (key3) => !!key3 && key3 === key3.trim() && key3.length <= 40 && !/[\u0000-\u001f\u007f]/.test(key3) && ![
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
  ].includes(key3);
  function profileFor(kind, fields5) {
    return {
      ...Object.fromEntries(templates[kind].core.map((key3) => [key3, unknownField])),
      ...fields5
    };
  }
  var relationGuide = "\u660E\u786E\u4EFB\u804C\u6216\u96B6\u5C5E\u624D\u7528 membership:true\uFF0C\u4ECE\u4EBA\u7269\u6216\u4E0B\u5C5E\u52BF\u529B\u6307\u5411\u4E0A\u7EA7\uFF0Clabel \u5199\u804C\u52A1\u3002\u5408\u4F5C\u3001\u76D1\u7BA1\u548C\u4F9B\u8D27\u6309\u4E8B\u5B9E\u65B9\u5411\u5199\u666E\u901A\u5173\u7CFB\u3002\u4FDD\u7BA1\u548C\u4F7F\u7528\u4E0D\u80FD\u63A8\u5B9A\u6240\u6709\u6743\u3002\u7269\u54C1\u79CD\u7C7B\u3001\u5E93\u5B58\u6982\u51B5\u5199 profile\uFF0C\u901A\u7528\u89C4\u5219\u53CA\u9002\u7528\u8303\u56F4\u5199 lore\u3002\u53EA\u8FDE\u6709\u72EC\u7ACB\u4F9D\u636E\u4E14\u503C\u5F97\u8FFD\u8E2A\u7684\u5177\u4F53\u5BF9\u8C61\uFF0C\u52FF\u6309\u76EE\u5F55\u7ED9\u52BF\u529B\u6302\u6EE1\u7269\u54C1\u6216\u9010\u4EF6\u8FDE\u901A\u7528\u89C4\u5219\u3002";
  var stockGuide = '\u5267\u60C5\u8981\u4EA4\u63A5\u7684\u552F\u4E00\u5B9E\u7269\u5728 T0 \u5C31\u767B\u8BB0 {op:"stock.put",id:"\u7269\u54C1ID",owner:"\u4EBA\u7269ID"}\uFF0C\u7269\u54C1\u548C\u4EBA\u7269\u7528\u88F8 ID\uFF0C\u52BF\u529B\u6301\u6709\u4EBA\u7528 faction:\u52BF\u529BID\u3002\u53EA\u5199\u201C\u4FDD\u7BA1\u201D\u5173\u7CFB\u4E0D\u4F1A\u4EA7\u751F\u6301\u6709\u72B6\u6001\uFF0C\u5DF2\u767B\u8BB0\u6301\u6709\u4E5F\u52FF\u91CD\u590D\u5199\u6210\u9759\u6001\u5173\u7CFB\u3002';
  var profileGuide = '\u65B0\u5EFA\u53EA\u9700 {op:"entity.put",kind:"character",name:"\u6797\u5C9A"}\u3002id \u9ED8\u8BA4\u7528\u540D\u79F0\uFF0C\u91CD\u540D\u53E6\u7ED9\u3002\u53EF\u9009 aliases\u3001summary \u548C profile\uFF0C\u8D44\u6599\u4E0D\u8DB3\u540E\u8865\u3002profile \u57FA\u7840\u5B57\u6BB5\u4E2D\uFF0C' + kinds.map((k) => k + " \u7528" + templates[k].core.join("\u3001")).join("\uFF0C") + '\u3002\u672A\u77E5\u53EF\u7701\u7565\uFF0C\u975E\u9002\u7528\u586B\u201C\u4E0D\u9002\u7528\u201D\uFF0C\u52FF\u6309\u59D3\u540D\u731C\u6027\u522B\u3002\u9759\u6001\u6269\u5C55\u5B57\u6BB5\u52A0\u5728 profile \u5185\uFF0C\u5267\u60C5\u4F1A\u6539\u53D8\u7684\u5355\u503C\u5B57\u6BB5\u7528 state.bind \u4E0E\u4E8B\u4EF6 sets\uFF0C\u4F18\u5148\u6CBF\u7528\u540C\u4E66\u540C\u7C7B\u5B57\u6BB5\u540D\u548C\u7C7B\u578B\uFF0C\u89C1 world_read() \u7684 profileFields\u3002\u4F8B {op:"entity.put",kind:"character",id:"lin",name:"\u6797\u5C9A",profile:{\u6027\u522B:"\u5973",\u8EAB\u4EFD:"\u9886\u822A\u5458",\u547C\u53F7:"\u5357\u98CE"}}\u3002';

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
    for (const key3 of templates[item.kind].core) {
      if (typeof item.profile[key3] !== "string")
        ctx.addIssue({
          code: "custom",
          path: ["profile", key3],
          message: templates[item.kind].title + "\u300C" + key3 + "\u300D\u5FC5\u586B\uFF0C\u8BF7\u7528\u6587\u5B57\uFF0C\u672A\u77E5\u586B\u201C\u5F85\u5B9A\u201D\u6216\u201C\u4E0D\u9002\u7528\u201D"
        });
    }
  });
  var facts = external_exports.record(id, value);
  var party = external_exports.string().max(210).regex(entityRef);
  var stateBinding = external_exports.object({
    ref: party,
    key: id,
    attribute: id,
    field,
    aliases: external_exports.array(field).max(16).optional(),
    ordered: external_exports.boolean().optional(),
    archived: external_exports.record(field, fieldValue).optional()
  }).strict();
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
      citation: id.max(80).optional(),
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
  var influences = external_exports.array(
    external_exports.object({ person: id, aspect: id, value, weight: external_exports.number().int().min(1).max(100) }).strict()
  ).min(1).max(16).optional();
  var compiledActions = external_exports.array(
    action.extend({
      checkpoint: external_exports.object({ unless: external_exports.array(id).max(32) }).strict().optional(),
      repeat: external_exports.object({ every: time.positive(), end: time.optional() }).strict().optional(),
      hold: external_exports.object({ until: time, release: id }).strict().optional(),
      policy: external_exports.object({
        target: facts.optional(),
        commitment,
        gains: external_exports.record(id, time),
        fears: external_exports.record(id, time),
        veto: id.optional(),
        trust,
        notice: id.optional(),
        influences
      }).strict().optional(),
      reaction: external_exports.discriminatedUnion("kind", [
        external_exports.object({
          kind: external_exports.literal("forward"),
          cite: external_exports.boolean().optional(),
          key: id,
          via: id,
          channel: id,
          delay: time,
          to: external_exports.array(id).min(1).max(200),
          trust
        }).strict(),
        external_exports.object({
          kind: external_exports.literal("verify"),
          distinctCitations: external_exports.boolean().optional(),
          key: id,
          via: id,
          source: id,
          reward: time.positive().max(100),
          penalty: time.positive().max(100)
        }).strict()
      ]).optional()
    })
  ).max(5e3);
  var signal = external_exports.object({ via: id, believes: facts.optional() }).strict();
  var offeredRules = external_exports.array(id).min(1).max(6).refine((items) => new Set(items).size === items.length, "\u9009\u9879\u7F16\u53F7\u91CD\u590D");
  var exact = external_exports.object({
    source: external_exports.string().min(1).max(1200),
    delivered: time,
    index: time,
    rule: id,
    choices: offeredRules.optional(),
    contextVersion: external_exports.literal(2).optional(),
    proof: external_exports.string().regex(/^[a-f0-9]{64}$/)
  }).strict();
  var offer = external_exports.object({
    via: id,
    label: id,
    aim: id.optional()
  }).strict();
  var rule = external_exports.object({
    ...shared,
    actor: id,
    needs: facts,
    sets: facts,
    trust,
    cost: time.positive().optional(),
    offer: offer.optional()
  }).strict().refine(
    (r) => !r.offer || !r.duration && Object.keys(r.sets).length > 0 && r.fragment?.track !== "\u6B63\u6587" && !["\u884C\u52A8\u7ED3\u679C", "\u9886\u7528", "\u5165\u5E93"].includes(r.offer.via),
    "offer \u4EC5\u7528\u4E8E\u6709 sets \u7684\u5373\u65F6\u573A\u5916\u884C\u52A8\uFF0C\u4E0D\u80FD\u7528\u7CFB\u7EDF\u56DE\u62A5\u6E20\u9053"
  );
  var goalSpec = external_exports.object({
    ...timing,
    id,
    actor: id,
    target: facts,
    until: time,
    motive: external_exports.object({ id, stage: external_exports.number().int().min(1).max(100), thread: id }).strict().optional(),
    paused: external_exports.boolean().optional(),
    trigger: signal.extend({ exact: exact.optional() }).optional(),
    withdraw: signal.optional(),
    trust
  }).strict();
  var passage = external_exports.object({
    id,
    version: id,
    text: external_exports.string(),
    event: external_exports.string().trim().min(1).max(1200),
    reveals: external_exports.array(id),
    chapter: id.optional(),
    outcome: external_exports.enum(["failed", "expired"]).optional()
  }).strict();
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
  var citation = external_exports.union([
    external_exports.object({ passage: id, version: id, quote: external_exports.string().trim().min(1).max(2e3) }).strict(),
    external_exports.object({ source: id, version: id, locator: id, quote: external_exports.string().trim().min(1).max(2e3).optional() }).strict(),
    external_exports.object({ ref: external_exports.string().trim().min(3).max(1208) }).strict()
  ]);
  var claim = external_exports.object({
    id,
    text: external_exports.string().trim().min(1).max(4e3),
    status: external_exports.enum(["observed", "reported", "hypothesis", "confirmed", "refuted", "unknown"]).default("unknown"),
    at: time.optional(),
    tags: external_exports.array(id).max(24).optional(),
    about: external_exports.array(external_exports.string().trim().min(3).max(1208)).max(32).optional(),
    supports: external_exports.array(citation).max(32).optional(),
    counters: external_exports.array(citation).max(32).optional(),
    test: storyAnchor.innerType().shape.condition.optional()
  }).strict().refine(
    ({ test }) => !test || test.kind !== "event" || test.from < test.before && !!(test.event || test.actor || Object.keys(test.sets ?? {}).length),
    "\u4E8B\u4EF6\u65AD\u8A00\u9700\u8981\u975E\u7A7A\u65F6\u95F4\u7A97\u53CA\u5339\u914D\u6761\u4EF6"
  );
  var note = external_exports.string().trim().min(1).max(1200);
  var list = (item, max = 12) => external_exports.array(item).min(1).max(max).refine((v) => new Set(v).size === v.length, "\u5F15\u7528\u91CD\u590D");
  var eventRef = external_exports.string().trim().regex(/^event:.+$/s, "\u7528 event:\u4E8B\u4EF6ID").max(1206);
  var sources = list(eventRef);
  var perception = external_exports.object({
    id,
    text: note,
    viewer: id.optional(),
    via: external_exports.enum(["sight", "hearing", "touch", "smell", "taste"]).optional(),
    scope: external_exports.enum(["narrator", "external", "global"]).optional(),
    verbatim: external_exports.literal(true).optional(),
    // Grant only which side of the exchange this line came from.
    spokenBy: external_exports.enum(["pov", "other"]).optional(),
    // Editorial choices apply only to this perception, never to the actor's knowledge.
    pace: external_exports.enum(["linger", "brief"]).optional(),
    transition: external_exports.enum(["continue", "cut", "return"]).optional()
  }).strict().refine(
    (f) => f.viewer ? !!f.via && !f.scope : !!f.scope && !f.via,
    "\u7247\u6BB5\u8BF7\u7ED9 viewer \u548C\u611F\u5B98 via\uFF0C\u6216\u5355\u72EC\u6307\u5B9A scope"
  );
  var sceneLink = external_exports.object({ ref: party, role: id }).strict();
  var historyStep = external_exports.object({
    id,
    kind: external_exports.enum(["action", "dialogue", "sound", "environment"]),
    actor: id.optional(),
    text: note,
    source: eventRef.optional(),
    links: external_exports.array(sceneLink.extend({ keys: list(id).optional() })).min(1).max(12).optional(),
    outcome: external_exports.enum(["success", "failed", "expired"]).optional(),
    changes: external_exports.array(external_exports.object({ key: id, from: value.optional(), to: value }).strict()).min(1).max(12).optional(),
    facts: external_exports.array(external_exports.object({ key: id, equals: value }).strict()).min(1).max(12).optional(),
    facets: external_exports.array(perception).max(16).optional()
  }).strict().refine((s) => JSON.stringify(s).length <= 8e3, "\u5355\u6B65\u8D85\u8FC7 8000 \u4E2A JSON \u5B57\u7B26\uFF0C\u8BF7\u6309\u884C\u52A8\u5206\u6B65");
  var historyBase = {
    format: external_exports.literal(1),
    stage: external_exports.literal("draft").optional(),
    act: id.optional(),
    order: time.optional()
  };
  var history = external_exports.discriminatedUnion("kind", [
    external_exports.object({
      ...historyBase,
      kind: external_exports.literal("scene"),
      heading: note.optional(),
      present: external_exports.array(id).max(80).optional(),
      start: note.optional(),
      silent: external_exports.boolean().optional(),
      steps: external_exports.array(historyStep).max(256).optional(),
      end: note.optional()
    }).strict(),
    external_exports.object({ ...historyBase, kind: external_exports.literal("note"), text: note.optional() }).strict()
  ]);
  var beat = external_exports.object({
    id,
    version: id,
    title: id.optional(),
    threads: list(id, 8),
    story: external_exports.string().trim().min(1).max(4e3).optional(),
    history: history.optional(),
    intent: note,
    choice: note,
    stakes: note,
    trigger: note.optional(),
    place: external_exports.string().regex(/^location:.+$/s).max(209).optional(),
    cast: external_exports.array(sceneLink).max(20).optional(),
    turn: external_exports.object({ before: note, evidence: note, after: note }).strict().refine((v) => v.before !== v.after, "\u8BF7\u5199\u51FA\u6709\u4F9D\u636E\u7684\u7ACB\u573A\u53D8\u5316").optional(),
    sources
  }).strict();
  var style = external_exports.object({
    guide: note,
    examples: external_exports.array(note).max(4).optional(),
    avoid: external_exports.array(id).max(12).optional(),
    voices: external_exports.array(external_exports.object({ actor: id, voice: note }).strict()).max(100).refine((v) => new Set(v.map((s) => s.actor)).size === v.length, "\u4EBA\u7269\u58F0\u7EBF\u91CD\u590D").optional()
  }).strict();
  var sceneSpec = external_exports.object({
    seconds: external_exports.number().finite().positive().max(36e4).optional(),
    fps: external_exports.number().int().min(1).max(240).optional(),
    speech: external_exports.enum(["silent", "dialogue"]).optional(),
    keyPoses: external_exports.boolean().optional(),
    cues: external_exports.array(id).min(1).max(24).optional()
  }).strict().refine(
    (s) => !s.fps || !s.seconds || Math.round(s.fps * s.seconds) > 0 && Math.abs(s.fps * s.seconds - Math.round(s.fps * s.seconds)) < 1e-6,
    "\u573A\u6B21\u65F6\u957F\u5FC5\u987B\u843D\u5728\u6307\u5B9A\u5E27\u7387\u7684\u6574\u5E27\u4E0A"
  );
  var pick = external_exports.object({ beat: id, step: id, facet: id }).strict();
  var uses = external_exports.array(
    external_exports.object({
      pick: external_exports.number().int().min(0).max(63),
      row: external_exports.number().int().min(1).max(100),
      quote: note,
      shot: id.optional()
    }).strict()
  ).max(128);
  var arrangement = external_exports.object({
    beats: list(id),
    pov: id.optional(),
    view: external_exports.enum(["narrator", "external", "global"]).optional(),
    picks: external_exports.array(pick).min(1).max(64).optional(),
    requires: external_exports.array(pick.extend({ unit: id })).min(1).max(16).optional(),
    tellingAt: time.optional(),
    at: time.optional(),
    entry: note.optional(),
    show: external_exports.array(note).max(12).optional(),
    reports: external_exports.array(
      external_exports.object({
        source: external_exports.string().regex(/^event:.+$/s).max(1206),
        index: external_exports.number().int().nonnegative()
      }).strict()
    ).max(8).refine(
      (rows2) => new Set(rows2.map((r) => JSON.stringify([r.source, r.index]))).size === rows2.length,
      "\u6D88\u606F\u5F15\u7528\u91CD\u590D"
    ).optional(),
    goal: note,
    stop: note,
    direction: note.optional(),
    spec: sceneSpec.optional()
  }).strict();
  var slate = external_exports.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{0,47}$/, "\u573A\u53F7\u6216\u955C\u53F7\u8BF7\u7528\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u70B9\u3001\u6A2A\u7EBF\u6216\u4E0B\u5212\u7EBF");
  var covers = external_exports.array(external_exports.number().int().min(0).max(23)).max(24).refine((v) => new Set(v).size === v.length, "\u52A8\u4F5C\u5E8F\u53F7\u91CD\u590D");
  var speaker = external_exports.object({ speaker: id, cue: id.optional() }).strict();
  var heading = external_exports.object({
    scene: slate,
    setting: external_exports.enum(["\u5185\u666F", "\u5916\u666F", "\u5185\u5916\u666F"]),
    time: id,
    cast: external_exports.array(id).max(100).refine((names3) => new Set(names3).size === names3.length, "\u51FA\u573A\u4EBA\u7269\u91CD\u590D"),
    silent: external_exports.boolean()
  }).strict();
  var scriptPart = external_exports.discriminatedUnion("type", [
    heading.extend({ type: external_exports.literal("heading") }),
    external_exports.object({ type: external_exports.literal("action") }).strict(),
    speaker.extend({ type: external_exports.literal("dialogue") }),
    external_exports.object({ type: external_exports.literal("sound") }).strict(),
    external_exports.object({ type: external_exports.literal("end") }).strict()
  ]);
  var shotPlan = external_exports.object({
    id: slate,
    framing: id,
    camera: note,
    blocking: note,
    cut: note,
    dialogue: external_exports.array(speaker.extend({ line: note })).min(1).max(50).optional(),
    poses: external_exports.array(external_exports.object({ frame: external_exports.number().int().min(0), pose: note }).strict()).min(1).max(100).optional()
  }).strict();
  var block = external_exports.object({
    text: external_exports.string().trim().min(1).max(2e4),
    caption: note.optional(),
    seconds: external_exports.number().finite().positive().max(3600).optional(),
    part: scriptPart.optional(),
    shot: shotPlan.optional(),
    covers: covers.optional()
  }).strict();
  var blocks = external_exports.array(block).min(1).max(100);
  var result = external_exports.object({
    version: id,
    uses: uses.optional(),
    // Preserve the identities the writer's local pick indices referred to.
    // Accepted versions without this field are read without migration.
    evidence: external_exports.object({ plan: id, picks: external_exports.array(pick).min(1).max(64) }).strict().optional(),
    sources: external_exports.array(external_exports.object({ beat: id, version: id }).strict()).max(12).optional(),
    styleVersion: id.optional(),
    disclosed: external_exports.array(external_exports.number().int().nonnegative()).max(8).refine((rows2) => new Set(rows2).size === rows2.length, "\u62AB\u9732\u5E8F\u53F7\u91CD\u590D").optional(),
    pageVersions: external_exports.array(id).min(1).max(100).optional(),
    basis: external_exports.string().regex(/^[0-9a-f]{64}$/),
    draft: external_exports.literal(true).optional(),
    pages: list(id, 100).optional(),
    blocks: blocks.optional(),
    notes: external_exports.array(note).max(12).optional()
  }).strict();
  var unit = arrangement.extend({
    id,
    version: id,
    result: result.optional(),
    // Internal snapshot of selected evidence. Never accepted as work.plan input.
    selection: external_exports.string().min(1).max(131072).optional()
  });
  var work = external_exports.object({
    id,
    title: id,
    module: id,
    moduleVersion: id,
    prose: external_exports.boolean().optional(),
    style: style.extend({ version: id }).optional(),
    units: external_exports.array(unit).max(5e3)
  }).strict();
  var scriptDecision = external_exports.object({ event: id, status: external_exports.enum(["deferred", "uncertain", "archived"]), reason: note }).strict();
  var gate = external_exports.object({ id, title: id, check: external_exports.object({ kind: id }).passthrough() }).strict();
  var replyLimit = 500;
  var goalLimit = 100;
  var goals = external_exports.array(goalSpec).max(goalLimit + replyLimit).superRefine((rows2, ctx) => {
    const replies = rows2.filter((g) => g.trigger?.exact).length;
    if (replies > replyLimit) ctx.addIssue({ code: "custom", message: "\u573A\u5916\u56DE\u5E94\u8D85\u8FC7 " + replyLimit + " \u6761" });
    if (rows2.length - replies > goalLimit)
      ctx.addIssue({ code: "custom", message: "\u666E\u901A\u76EE\u6807\u8D85\u8FC7 " + goalLimit + " \u4E2A" });
  });
  var schema = external_exports.object({
    world: id,
    branch: id,
    claims: external_exports.array(claim).max(2e4).optional(),
    gates: external_exports.array(gate).max(32).refine((list4) => new Set(list4.map((g) => g.id)).size === list4.length, "\u957F\u671F\u89C4\u5219 ID \u91CD\u590D").optional(),
    storyAnchors: external_exports.array(storyAnchor).max(128).refine((list4) => new Set(list4.map((a) => a.id)).size === list4.length, "\u951A\u70B9 ID \u91CD\u590D").optional(),
    horizon: time,
    beats: external_exports.array(beat).max(5e3).optional(),
    scriptDecisions: external_exports.array(scriptDecision).max(5e3).optional(),
    works: external_exports.array(work).max(100).optional(),
    relations: external_exports.array(relation).max(5e3).optional(),
    extensions: external_exports.record(external_exports.string().regex(/^[a-z][a-z0-9.-]*$/), external_exports.object({ version: id, data: external_exports.unknown() }).strict()).optional(),
    entities: external_exports.array(entity).optional(),
    stateBindings: external_exports.array(stateBinding).max(5e3).optional(),
    domains: external_exports.record(id, external_exports.array(value).min(1)),
    actions: external_exports.array(action).max(5e3),
    goals,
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

  // src/engine/history.ts
  function history2(log, revision = log.events.length) {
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
      for (const [key3, value3] of Object.entries(e.sets)) {
        const prior = active2.get(key3);
        if (prior?.from === e.at) throw Error("Conflicting writes " + key3);
        if (prior) prior.to = e.at;
        const interval = { key: key3, value: value3, from: e.at, to: null, source: e.id, revision: i + 1 };
        active2.set(key3, interval);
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
      history2(log, revision).filter((i) => i.from <= at && (i.to === null || at < i.to)).map(({ key: key3, value: value3, source }) => [key3, { key: key3, value: value3, source }])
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
      for (const [key3, value3] of Object.entries(message.believes ?? {})) {
        if (times.get(key3) === delivered && current2.get(key3)?.value !== value3) current2.delete(key3);
        else current2.set(key3, { key: key3, value: value3, source });
        times.set(key3, delivered);
      }
    }
    return current2;
  }
  function recall(m) {
    const { note: note2, trust: trust2, attitude } = m;
    return {
      note: note2,
      ...attitude && { attitude: { person: attitude.person, aspects: { ...attitude.aspects } } },
      ...trust2 && { trust: { person: trust2.person, delta: trust2.delta } }
    };
  }
  function trustHistory(reports) {
    const result2 = /* @__PURE__ */ new Map();
    let time4 = -1;
    const deltas = /* @__PURE__ */ new Map();
    function commit() {
      for (const [person, delta] of deltas) {
        const state = result2.get(person);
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
      const entry = result2.get(trust2.person) ?? { score: 0, sources: [] };
      entry.sources.push(source);
      result2.set(trust2.person, entry);
      deltas.set(trust2.person, (deltas.get(trust2.person) ?? 0) + trust2.delta);
    }
    commit();
    return result2;
  }
  function attitudes(reports) {
    const rows2 = /* @__PURE__ */ new Map();
    for (const { delivered: at, message, source } of reports) {
      const update = message.memory?.attitude;
      if (!update) continue;
      const { person } = update;
      for (const [aspect, value3] of Object.entries(update.aspects)) {
        const key3 = JSON.stringify([person, aspect]), prior = rows2.get(key3);
        const conflict = prior?.at === at && (prior.conflict || prior.value !== value3);
        rows2.set(key3, { person, aspect, value: value3, at, source, conflict });
      }
    }
    return [...rows2.values()].filter((row2) => !row2.conflict);
  }
  function mind(log, actor, at = log.through) {
    if (!actor || tick(at) > log.through) throw Error("Invalid perspective");
    const reports = received(log.events, actor, at);
    const relations = attitudes(reports).map(({ person, aspect, value: value3, at: at2 }) => ({ person, aspect, value: value3, at: at2 }));
    const citations = reports.flatMap(
      ({ delivered: at2, message: m }) => m.citation ? [{ at: at2, via: m.via, citation: m.citation, keys: Object.keys(m.believes ?? {}) }] : []
    );
    return {
      ...relations.length && { relations },
      ...citations.length && { citations },
      beliefs: Object.fromEntries([...reportBeliefs(reports)].map(([k, v]) => [k, v.value])),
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
      ...message.citation && { citation: message.citation },
      beliefs: { ...message.believes },
      ...message.memory && { memory: recall(message.memory) },
      ...message.fragment ? { fragment: disclose(message.fragment) } : {}
    }));
  }
  function impact(log, changed) {
    const affected = new Set(changed);
    const paths = [];
    for (const e of log.events) {
      for (const [type2, refs2] of [
        ["cause", e.causes],
        ["observation", e.informedBy]
      ]) {
        for (const from of refs2)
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

  // src/engine/evidenceIndex.ts
  function add(index, key3, row2) {
    const series = index.get(key3) ?? [];
    series.push(row2);
    index.set(key3, series);
  }
  function firstAtOrAfter(rows2, at) {
    let lo = 0, hi = rows2.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (rows2[mid].at < at) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  function lookup(index, key3, at) {
    const rows2 = index.get(key3);
    if (!rows2) return;
    return rows2[firstAtOrAfter(rows2, at + 1) - 1]?.evidence;
  }
  function beliefsByTime(events) {
    const deliveries = /* @__PURE__ */ new Map();
    for (const e of events) {
      for (const message of e.messages) {
        if (!message.believes) continue;
        const reports = deliveries.get(message.to) ?? [];
        reports.push({ delivered: e.at + (message.delay ?? 0), source: e.id, message });
        deliveries.set(message.to, reports);
      }
    }
    const indexes = /* @__PURE__ */ new Map();
    for (const [actor, reports] of deliveries) {
      const index = /* @__PURE__ */ new Map();
      reports.sort((a, b) => a.delivered - b.delivered);
      for (let start2 = 0; start2 < reports.length; ) {
        const at = reports[start2].delivered;
        let end = start2 + 1;
        while (reports[end]?.delivered === at) end++;
        const group2 = reports.slice(start2, end);
        const result2 = reportBeliefs(group2);
        const keys = new Set(group2.flatMap(({ message }) => Object.keys(message.believes ?? {})));
        for (const key3 of keys) add(index, key3, { at, evidence: result2.get(key3) });
        start2 = end;
      }
      indexes.set(actor, index);
    }
    return indexes;
  }
  function evidenceIndex(log, delivered) {
    let facts2;
    let accounts;
    return {
      fact(key3, at) {
        if (tick(at) > log.through) throw Error("Outside simulated time");
        if (!facts2) {
          facts2 = /* @__PURE__ */ new Map();
          for (const { key: key4, value: value3, source, from } of history2(log))
            add(facts2, key4, { at: from, evidence: { key: key4, value: value3, source } });
        }
        return lookup(facts2, key3, at);
      },
      belief(actor, key3, at) {
        accounts ??= beliefsByTime(delivered);
        const index = accounts.get(actor);
        return index && lookup(index, key3, at);
      }
    };
  }

  // src/project/anchors.ts
  function assessAnchors(view2, at = view2.through) {
    const list4 = view2.project.storyAnchors ?? [];
    if (!list4.length) return [];
    const log = { ...view2, world: view2.project.world, branch: view2.project.branch };
    const events = view2.events.filter((e) => e.at <= at && e.status === "success");
    const byId2 = new Map(events.map((e) => [e.id, e]));
    const index = evidenceIndex(log, events);
    return list4.map((anchor2) => {
      const { id: id2, title: title2, strength, condition: c, after } = anchor2;
      const end = c.kind === "event" ? c.before - 1 : c.at;
      const report2 = (state, evidence2, when) => ({
        id: id2,
        title: title2,
        strength,
        state,
        end,
        evidence: evidence2,
        when,
        blocked: strength === "locked" && state === "violated",
        ...state === "pending" && { remaining: end - at }
      });
      const trigger = after ? byId2.get(after) : void 0;
      if (after && !trigger) return report2("dormant");
      if (c.kind === "event") {
        const from = Math.max(c.from, trigger ? trigger.at + 1 : 0);
        const matches2 = Object.entries(c.sets ?? {});
        const candidates = c.event ? [byId2.get(c.event)] : events;
        const start2 = c.event ? 0 : firstAtOrAfter(events, from);
        for (let i = start2; i < candidates.length; i++) {
          const e = candidates[i];
          if (!e || e.at >= c.before) break;
          if (e.at < from || c.actor && e.actor !== c.actor) continue;
          if (matches2.every(([key3, value3]) => e.sets[key3] === value3))
            return report2(c.forbid ? "violated" : "met", e.id, e.at);
        }
        return report2(at < end ? "pending" : c.forbid ? "met" : "violated");
      }
      if (at < c.at) return report2("pending");
      if (trigger && trigger.at >= c.at) return report2("unknown");
      const fact = c.kind === "fact" ? index.fact(c.key, c.at) : index.belief(c.actor, c.key, c.at);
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
  function operation(schema3, help, apply, options = {}) {
    return {
      schema: schema3,
      help,
      preserveHistory: !!options.preserveHistory,
      run: (p, input, version3, context) => apply(p, schema3.parse(input), version3, context)
    };
  }
  function condition(schema3, help, test) {
    return {
      schema: schema3,
      help,
      run: (v, input, registry) => test(v, schema3.parse(input), registry)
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
    // Scope only synchronous, trusted operations. No project data or tool
    // arguments can choose how a provider resolves a historical resource.
    resourcesInUse;
    get resourceScope() {
      return this.resourcesInUse;
    }
    withResources(purpose, work2) {
      const prior = this.resourcesInUse;
      this.resourcesInUse = { purpose };
      try {
        return work2();
      } finally {
        this.resourcesInUse = prior;
      }
    }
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
      const modules = new Set(this.workModules.map((m) => m.id));
      const versions2 = /* @__PURE__ */ new Set();
      for (const m of domain.workModules ?? []) {
        const key3 = m.id + "@" + m.version;
        if (!/^[a-z][a-z0-9.-]*$/.test(m.id) || !m.version.trim() || modules.has(m.id) || versions2.has(key3))
          throw Error("Invalid or duplicate work module " + m.id);
        versions2.add(key3);
      }
      for (const kind of ["commands", "checks", "removals"])
        for (const key3 of Object.keys(domain[kind] ?? {})) {
          if (this.find(kind, key3)) throw Error("Duplicate " + kind + " " + key3);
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
    get workModules() {
      return this.domains.flatMap((d) => d.workModules ?? []);
    }
    get currentWorkModules() {
      return this.workModules.filter((m) => this.workModule(m.id) === m);
    }
    workModule(id2, version3) {
      const module = this.workModules.find(
        (m) => m.id === id2 && (version3 === void 0 || m.version === version3)
      );
      if (!module)
        throw Error("\u7F3A\u5C11\u4F5C\u54C1\u6A21\u5757\u6216\u7248\u672C\u4E0D\u7B26 " + id2 + (version3 ? "@" + version3 : "") + "\u3002\u5DF2\u4FDD\u5B58\u4F5C\u54C1\u4ECD\u53EF\u9605\u8BFB\u3002");
      return module;
    }
    find(kind, key3) {
      for (const d of this.entries.values()) {
        const table = d[kind];
        if (table && Object.hasOwn(table, key3)) return table[key3];
      }
    }
    lookup(key3) {
      if (key3 !== "remove") return this.find("commands", key3);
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
    command(key3) {
      const item = this.lookup(key3);
      if (!item) throw Error("Unknown operation " + key3);
      return item;
    }
    check(key3) {
      const item = this.find("checks", key3);
      if (!item) throw Error("Unknown check " + key3);
      return { ...item, run: (view2, input) => item.run(view2, input, this) };
    }
    parser(type2) {
      return external_exports.object({ [type2]: external_exports.string() }).passthrough().transform((v, ctx) => {
        const key3 = v[type2];
        const item = type2 === "op" ? this.lookup(key3) : this.find("checks", key3);
        if (!item) {
          ctx.addIssue({ code: "custom", message: "Unknown " + type2 + " " + key3 });
          return external_exports.NEVER;
        }
        const result2 = item.schema.safeParse(v);
        if (!result2.success) {
          for (const issue of result2.error.issues) ctx.addIssue(issue);
          return external_exports.NEVER;
        }
        return result2.data;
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
  function reportsByActor(events, at, include) {
    const actors = /* @__PURE__ */ new Map();
    for (const e of events) {
      if (e.at > at) continue;
      for (const message of e.messages) {
        const delivered = e.at + (message.delay ?? 0);
        if (delivered > at || !include(message)) continue;
        const reports = actors.get(message.to) ?? [];
        reports.push({ delivered, message, source: e.id });
        actors.set(message.to, reports);
      }
    }
    for (const reports of actors.values()) reports.sort((a, b) => a.delivered - b.delivered);
    return actors;
  }
  function put(items, item, key3) {
    const i = items.findIndex((v) => key3(v) === key3(item));
    if (i < 0) items.push(item);
    else items[i] = item;
  }
  var byId = (v) => v.id ?? "";
  function removeById(list4, id2) {
    const i = list4.findIndex((x) => x.id === id2);
    if (i === -1) throw Error("\u5220\u9664\u5BF9\u8C61\u4E0D\u5B58\u5728 " + id2);
    list4.splice(i, 1);
  }
  function removeDomain(p, key3) {
    if (!Object.hasOwn(p.domains, key3)) throw Error("\u6CA1\u6709\u5B9A\u4E49\u5C5E\u6027 " + key3);
    const anchor2 = p.storyAnchors?.find(
      ({ condition: c }) => c.kind === "event" ? Object.hasOwn(c.sets ?? {}, key3) : c.key === key3
    );
    if (anchor2) throw Error("\u5C5E\u6027\u4ECD\u88AB\u6545\u4E8B\u951A\u70B9\u5F15\u7528\uFF0C\u8BF7\u5148\u6838\u5BF9 anchor:" + anchor2.id);
    delete p.domains[key3];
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
    graph(v, at, { add: add2, edge }) {
      assessAnchors(v, at).forEach((report2, i) => {
        const a = v.project.storyAnchors[i];
        const ref = add2("anchor", a.id, a.title, { ...a, report: report2 }, conditionLabel(a), report2.when, report2.state);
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

  // src/project/manifest.ts
  var manifestPageSize = 20;
  function manifestIssueLimit(count2) {
    return count2 > manifestPageSize ? 12 : manifestPageSize;
  }

  // src/project/claims.ts
  function visitProjectRefs(p, visit2) {
    for (const e of p.entities ?? []) visit2(e.kind + ":" + e.id, e);
    for (const [type2, items] of [
      ["event", p.actions],
      ["goal", p.goals],
      ["rule", p.rules],
      ["passage", p.passages],
      ["anchor", p.storyAnchors],
      ["beat", p.beats],
      ["work", p.works],
      ["relation", p.relations],
      ["claim", p.claims]
    ]) {
      for (const entry of items ?? []) visit2(type2 + ":" + entry.id, entry);
    }
    p.promises.forEach((q, i) => visit2("promise:" + (q.id ?? "@" + i), q));
    p.assets.forEach((asset, i) => visit2("asset:" + assetId(asset, i), asset));
    for (const [key3, values] of Object.entries(p.domains)) visit2("fact:" + key3, values);
  }
  function projectRefs(p) {
    const refs2 = /* @__PURE__ */ new Set();
    visitProjectRefs(p, (ref) => refs2.add(ref));
    return refs2;
  }
  function claimLinks(c) {
    const links = (c.about ?? []).map((ref) => ({ field: "about", ref }));
    for (const field4 of ["supports", "counters"])
      for (const e of c[field4] ?? []) {
        if ("ref" in e) links.push({ field: field4, ref: e.ref });
        if ("passage" in e) links.push({ field: field4, ref: "passage:" + e.passage });
      }
    return links;
  }
  function checkClaimLinks(view2) {
    if (!view2.project.claims?.length) return;
    const known = projectRefs(view2.project);
    for (const event of view2.events) known.add("event:" + event.id);
    for (const c of view2.project.claims)
      for (const { field: field4, ref } of claimLinks(c)) {
        if (ref === "claim:" + c.id || !known.has(ref))
          throw Error(
            "claim:" + c.id + "." + field4 + " \u5F15\u7528\u81EA\u8EAB\u6216\u4E0D\u5B58\u5728\u7684\u5BF9\u8C61 " + ref + "\u3002\u53EF\u540C\u6279\u8865\u5EFA\u6216\u4FEE\u6B63\u5F15\u7528\u3002"
          );
      }
  }
  var alternativeLimit = 8;
  function claimGroups(claims) {
    const groups = /* @__PURE__ */ new Map();
    const key3 = (t) => JSON.stringify([t.kind, t.at, t.key, t.kind === "belief" && t.actor]);
    for (const c of claims) {
      const t = c.test;
      if (!t || t.kind === "event") continue;
      const label4 = key3(t);
      const group2 = groups.get(label4) ?? { total: 0, answers: /* @__PURE__ */ new Map() };
      const list4 = group2.answers.get(t.equals) ?? [];
      list4.push(c.id);
      group2.total++;
      group2.answers.set(t.equals, list4);
      groups.set(label4, group2);
    }
    return { groups, key: key3 };
  }
  function assessClaims(view2, at = view2.through) {
    const claims = (view2.project.claims ?? []).filter((c) => c.at === void 0 || c.at <= at);
    if (!claims.length) return [];
    const pages = new Map(view2.project.passages.map((p) => [p.id, p]));
    const storyAnchors = claims.flatMap(
      (c) => c.test ? [
        {
          id: c.id,
          title: c.id,
          condition: c.test,
          strength: "exploratory",
          origin: "source"
        }
      ] : []
    );
    const tests = new Map(
      assessAnchors({ ...view2, project: { ...view2.project, storyAnchors } }, at).map((r) => [r.id, r])
    );
    const { groups, key: key3 } = claimGroups(claims);
    return claims.map((c) => {
      const t = c.test;
      const other = [];
      let alternativeCount = 0;
      if (t && t.kind !== "event") {
        const group2 = groups.get(key3(t));
        alternativeCount = group2.total - group2.answers.get(t.equals).length;
        for (const [value3, ids] of group2.answers) {
          if (value3 !== t.equals) other.push(...ids.slice(0, alternativeLimit - other.length));
          if (other.length >= alternativeLimit) break;
        }
      }
      const citations = ["supports", "counters"].flatMap(
        (field4) => (c[field4] ?? []).map((e, index) => {
          if ("ref" in e) return { field: field4, index, state: "linked" };
          if ("source" in e) return { field: field4, index, state: "external" };
          const page = pages.get(e.passage);
          return {
            field: field4,
            index,
            state: page?.version === e.version && page.text.includes(e.quote) ? "verified" : "stale",
            passage: e.passage,
            current: page?.version
          };
        })
      );
      const result2 = tests.get(c.id);
      return {
        id: c.id,
        status: c.status,
        citations,
        result: result2,
        alternatives: other,
        ...alternativeCount > other.length && { alternativeCount },
        review: citations.some((e) => e.state === "stale") || !!c.counters?.length || other.length > 0 || (c.status === "refuted" ? result2?.state === "met" : result2?.state === "violated")
      };
    });
  }
  var claimLabels = {
    observed: "\u539F\u6587",
    reported: "\u8F6C\u8FF0",
    hypothesis: "\u63A8\u6D4B",
    confirmed: "\u5DF2\u786E\u8BA4",
    refuted: "\u5DF2\u5426\u5B9A",
    unknown: "\u672A\u5B9A"
  };

  // src/plugins/evidence.ts
  var unique = (v) => v.length === new Set(v).size;
  var refs = external_exports.array(external_exports.string().trim().min(3).max(1208)).min(1).max(5e3).refine(unique, "\u6E05\u5355\u6709\u91CD\u590D\u5F15\u7528");
  var names = external_exports.array(id).min(1).max(5e3).refine(unique, "\u6E05\u5355\u6709\u91CD\u590D\u7F16\u53F7");
  var evidence = {
    id: "evidence",
    nodes: ["claim", "gate"],
    appliesTo: (v) => !!(v.project.claims?.length || v.project.gates?.length),
    commands: {
      "gate.put": operation(
        external_exports.object({ op: external_exports.literal("gate.put"), item: gate }).strict(),
        "gate.put(item:{id,title,check})\u3002\u4EC5\u6309\u4F5C\u8005\u660E\u786E\u8981\u6C42\uFF0C\u628A\u5DF2\u767B\u8BB0\u68C0\u67E5\u8BBE\u4E3A\u6BCF\u4E2A\u540E\u7EED\u7248\u672C\u90FD\u5FC5\u987B\u6EE1\u8DB3\u7684\u957F\u671F\u89C4\u5219\u3002\u5355\u6B21\u9A8C\u6536\u7528 checks\u3002\u4FEE\u6539\u6216\u79FB\u9664\u5DF2\u91C7\u7EB3\u89C4\u5219\u987B\u7531\u4F5C\u8005\u5355\u72EC\u786E\u8BA4\u3002",
        (p, c, _, ctx) => {
          if (!ctx) throw Error("\u957F\u671F\u89C4\u5219\u9700\u8981\u53EF\u7528\u7684\u68C0\u67E5\u5668");
          const check2 = ctx.registry.parser("kind").parse(c.item.check);
          put(p.gates ??= [], { ...c.item, check: check2 }, byId);
        }
      ),
      "claim.put": operation(
        external_exports.object({ op: external_exports.literal("claim.put"), item: claim }).strict(),
        'claim.put(item:{id,text,status?:observed|reported|hypothesis|confirmed|refuted|unknown,at?,tags?,about?:["beat:b"],supports?,counters?,test?})\u3002\u8BC1\u636E\u9879 {source,version,locator,quote?}\u3001{passage,version,quote} \u6216 {ref}\u3002test \u4E0E\u951A\u70B9 condition \u540C\u5F62\u3002\u72EC\u7ACB\u4E8E\u4E8B\u5B9E\u4E0E\u4EBA\u7269\u6240\u77E5\u3002',
        (p, c) => put(p.claims ??= [], c.item, byId)
      ),
      "claim.patch": operation(
        external_exports.object({
          op: external_exports.literal("claim.patch"),
          id,
          changes: claim.innerType().omit({ id: true }).partial().strict().refine((v) => Object.keys(v).length > 0, "\u7F3A\u5C11\u4FEE\u6539\u5B57\u6BB5")
        }).strict(),
        "claim.patch(id,changes:{status?,text?,about?,tags?,supports?,counters?,at?,test?})\u3002\u4EC5\u66FF\u6362\u7ED9\u5B9A\u5B57\u6BB5\u3002",
        (p, c) => {
          const item = p.claims?.find((v) => v.id === c.id);
          if (!item) throw Error("\u672A\u627E\u5230 claim:" + c.id);
          Object.assign(item, c.changes);
        }
      )
    },
    removals: {
      claim: (p, id2) => removeById(p.claims ?? [], id2),
      gate: (p, id2) => removeById(p.gates ?? [], id2)
    },
    entityLinks(p, link) {
      for (const c of p.claims ?? []) {
        for (const { ref, field: field4 } of claimLinks(c)) {
          const i = ref.indexOf(":");
          link(ref.slice(0, i), ref.slice(i + 1), "claim:" + c.id, field4);
        }
        if (c.test && "actor" in c.test) link("character", c.test.actor, "claim:" + c.id, "test.actor");
      }
    },
    checks: {
      "history.assert": condition(
        external_exports.object({ kind: external_exports.literal("history.assert"), expected: storyAnchor }).strict(),
        "history.assert(expected:{id,title,condition}) \u56FA\u5B9A\u4E00\u9879\u72EC\u7ACB\u7684\u951A\u70B9\u6761\u4EF6\u3002\u4EC5 met \u901A\u8FC7\uFF0C\u672A\u77E5\u3001\u5F85\u53D1\u751F\u3001\u672A\u89E6\u53D1\u5747\u7F3A\u8BC1\u3002",
        (v, c) => {
          const [r] = assessAnchors({ ...v, project: { ...v.project, storyAnchors: [c.expected] } });
          return {
            ok: r.state === "met",
            actual: r.state,
            end: r.end,
            evidence: r.evidence,
            when: r.when,
            ...r.state !== "met" && { reason: c.expected.title + " \xB7 " + r.state }
          };
        }
      ),
      coverage: condition(
        external_exports.object({ kind: external_exports.literal("coverage"), refs }).strict(),
        'coverage(refs:["passage:p","beat:b","claim:c"]) \u6838\u5BF9\u5B9E\u9645\u767B\u8BB0\u6E05\u5355\u3002\u4E8B\u4EF6\u8981\u6C42\u6210\u529F\uFF0C\u6B63\u6587\u8981\u6C42\u975E\u7A7A\u3002\u4F5C\u54C1\u6210\u7A3F\u7528 work.delivery\u3002',
        (v, c) => {
          const known = projectRefs(v.project);
          const delivered = new Set(v.events.filter((e) => e.status === "success").map((e) => "event:" + e.id));
          for (const p of v.project.passages) if (!p.text.trim()) known.delete("passage:" + p.id);
          const missing = c.refs.filter((r) => !(r.startsWith("event:") ? delivered : known).has(r));
          return {
            ok: !missing.length,
            expected: c.refs.length,
            actual: c.refs.length - missing.length,
            missing: missing.slice(0, manifestPageSize),
            ...missing.length && { reason: "\u672A\u4EA4\u4ED8 " + missing.slice(0, 6).join("\u3001") }
          };
        }
      ),
      "claim.evidence": condition(
        external_exports.object({ kind: external_exports.literal("claim.evidence"), ids: names, require: external_exports.enum(["quote", "test", "both"]) }).strict(),
        "claim.evidence(ids,require:quote|test|both)\u3002quote \u8981\u6C42\u652F\u6301\u5F15\u6587\u5728\u6307\u5B9A\u6B63\u6587\u7248\u672C\u9010\u5B57\u5B58\u5728\uFF0C\u5916\u90E8\u51FA\u5904\u4E0D\u8BA1\u3002test \u8981\u6C42\u6307\u5B9A\u65AD\u8A00\u91CD\u653E\u4E3A met\u3002",
        (v, c) => {
          const rows2 = new Map(assessClaims(v).map((r) => [r.id, r]));
          const issues = c.ids.flatMap((id2) => {
            const r = rows2.get(id2);
            const quote = r?.citations.some((s) => s.field === "supports" && s.state === "verified");
            const test = r?.result?.state ?? "unknown";
            return c.require !== "test" && !quote || c.require !== "quote" && test !== "met" ? [{ id: id2, quote: !!quote, test, evidence: r?.result?.evidence }] : [];
          });
          return {
            ok: !issues.length,
            expected: c.ids.length,
            actual: c.ids.length - issues.length,
            issues: issues.slice(0, manifestIssueLimit(c.ids.length)),
            ...issues.length && { reason: "\u9648\u8FF0\u7F3A\u8BC1\u6216\u65AD\u8A00\u672A\u6EE1\u8DB3 \xB7 " + issues[0].id }
          };
        }
      )
    },
    graph(v, at, { add: add2, edge }) {
      for (const g of v.project.gates ?? []) add2("gate", g.id, g.title, g, g.check.kind);
      const reports = new Map(assessClaims(v, at).map((r) => [r.id, r]));
      for (const c of v.project.claims ?? []) {
        const report2 = reports.get(c.id);
        if (!report2) continue;
        const ref = add2("claim", c.id, c.text.slice(0, 80), { ...c, report: report2 }, c.text, c.at, c.status);
        for (const entry of claimLinks(c)) edge(entry.ref, ref, entry.field);
        if (report2.result?.evidence) edge("event:" + report2.result.evidence, ref, "tested");
      }
    },
    panels: [
      {
        id: "gates",
        title: "\u957F\u671F\u89C4\u5219",
        order: 47,
        placement: "diagnostics",
        rows: (v) => (v.project.gates ?? []).map((g) => ({
          ref: "gate:" + g.id,
          title: g.title,
          detail: g.check.kind
        }))
      },
      {
        id: "evidence",
        title: "\u9648\u8FF0\u4E0E\u8BC1\u636E",
        order: 46,
        placement: "diagnostics",
        rows(v) {
          const reports = new Map(assessClaims(v).map((r) => [r.id, r]));
          return (v.project.claims ?? []).map((c) => {
            const r = reports.get(c.id);
            const label4 = claimLabels[c.status];
            return {
              ref: "claim:" + c.id,
              title: label4 + " \xB7 " + c.text.slice(0, 80),
              detail: [r?.review && "\u5F85\u590D\u6838", r?.result?.state, ...c.tags ?? [], ...c.about ?? []].filter(Boolean).join(" \xB7 ")
            };
          });
        }
      }
    ]
  };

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
    for (const [key3, n] of [...Object.entries(a.consume ?? {}), ...Object.entries(a.produce ?? {})]) {
      const domain = world.domains[key3];
      if (!a.actor && Object.hasOwn(a.consume ?? {}, key3) || !Number.isSafeInteger(n) || n <= 0 || !Object.hasOwn(world.domains, key3) || !domain.length || domain.some((v) => typeof v !== "number" || !Number.isSafeInteger(v) || v < 0) || Object.hasOwn(a.sets ?? {}, key3))
        throw Error(
          (Object.hasOwn(a.consume ?? {}, key3) ? "Invalid consumption " : "Invalid production ") + key3
        );
    }
  }
  function charge(a, reality, world, issues, sources2) {
    const entries = [];
    for (const [key3, amount] of [...Object.entries(a.consume ?? {}), ...Object.entries(a.produce ?? {})]) {
      const fact = reality.get(key3);
      if (!fact) {
        issues.push({ kind: "unknown", key: key3, expected: amount });
        continue;
      }
      sources2.push(fact.source);
      const left = Number(fact.value) + (Object.hasOwn(a.produce ?? {}, key3) ? amount : -amount);
      if (left < 0 || !world.domains[key3].includes(left)) {
        issues.push({ kind: "mismatch", key: key3, expected: amount, actual: fact.value, source: fact.source });
      } else entries.push([key3, left]);
    }
    return {
      debit: Object.fromEntries(entries.filter(([key3]) => Object.hasOwn(a.consume ?? {}, key3))),
      credit: Object.fromEntries(entries.filter(([key3]) => Object.hasOwn(a.produce ?? {}, key3)))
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
    for (const [key3, value3] of Object.entries(when)) {
      const fact = reality.get(key3);
      if (!fact || fact.value !== value3) return [];
      matches2.push({ kind: "interrupted", key: key3, actual: value3, source: fact.source });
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

  // src/engine/agency.ts
  function assess(action3, events, at) {
    return assessReports(action3, events, at, received(events, action3.actor, at));
  }
  function assessReports(action3, events, at, reports) {
    const { target, notice, gains, fears, veto, trust: trust2 } = action3.policy;
    const actor = action3.actor;
    const known = reportBeliefs(reports);
    const sources2 = /* @__PURE__ */ new Set();
    const checks = [];
    const sum = (weights2) => Object.values(weights2).reduce((a, b) => a + b, 0);
    const influences2 = action3.policy.influences;
    const relations = influences2 ? attitudes(reports) : [];
    const matches2 = (influences2 ?? []).flatMap((factor) => {
      const prior2 = relations.find(
        (r) => r.person === factor.person && r.aspect === factor.aspect && r.value === factor.value
      );
      if (!prior2) return [];
      sources2.add(prior2.source);
      return [{ ...factor, source: prior2.source }];
    });
    const score2 = (action3.priority ?? 0) + sum(gains) - sum(fears) + matches2.reduce((n, f) => n + f.weight, 0);
    const commitment2 = action3.policy.commitment;
    const prior = commitment2 ? events.filter((e) => e.at <= at && e.actor === actor && e.goal === action3.id && e.decision?.pursuit) : [];
    const last = prior.at(-1);
    const progress2 = last?.decision?.pursuit;
    let stage = progress2?.stage ?? 1;
    if (progress2?.completed && last?.status === "success") stage++;
    const milestones = commitment2?.milestones ?? [];
    const holds = (facts2) => Object.entries(facts2).every(([k, v]) => known.get(k)?.value === v);
    while (stage <= milestones.length && holds(milestones[stage - 1])) {
      for (const key3 of Object.keys(milestones[stage - 1])) sources2.add(known.get(key3).source);
      stage++;
    }
    const withdrawal = commitment2?.withdrawVia && reports.find(
      (r) => r.delivered >= action3.at && r.delivered <= action3.until && r.message.via === commitment2.withdrawVia
    );
    function result2(state) {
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
        assessment: {
          gains,
          fears,
          score: score2,
          sources: [...sources2],
          ...matches2.length && { influences: matches2 }
        }
      };
    }
    if (at < action3.at) return result2("early");
    if (stage > milestones.length + 1) return result2("satisfied");
    if (withdrawal) {
      sources2.add(withdrawal.source);
      return result2("withdrawn");
    }
    if (at > action3.until) return result2("expired");
    if (veto) return result2("veto");
    if (notice) {
      if (!reports.some((r) => r.source === notice)) return result2("unreceived");
      sources2.add(notice);
    }
    if (!last)
      for (const [key3, value3] of Object.entries(action3.expects ?? {})) {
        const info = known.get(key3);
        if (!info || info.value !== value3) return result2("unaware");
        sources2.add(info.source);
      }
    if (target && holds(target)) return result2("satisfied");
    if (trust2) {
      const evidence2 = trustHistory(reports).get(trust2.person) ?? { score: 0, sources: [] };
      checks.push({ ...trust2, ...evidence2 });
      if (evidence2.score < trust2.min) return result2("distrust");
    }
    return result2(score2 > 0 ? "active" : "averse");
  }
  function drives(actions, events, at, inbox) {
    const goals2 = [];
    const reasons = /* @__PURE__ */ new Map();
    for (const a of actions) {
      if (!a.policy?.target || a.at > at || a.until < at) continue;
      const result2 = assessReports(a, events, at, inbox(a.actor, at));
      if (result2.state !== "active") continue;
      goals2.push({
        id: a.id,
        actor: a.actor,
        at: a.at,
        until: a.until,
        priority: result2.score,
        target: result2.pursuit?.target ?? a.policy.target
      });
      reasons.set(a.id, result2);
    }
    return { goals: goals2, reasons };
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
  function reactionReports(r, reports) {
    const current2 = reportBeliefs(reports).get(r.key);
    if (!current2) return;
    const keyed = reports.filter((t) => Object.hasOwn(t.message.believes ?? {}, r.key));
    const prior = r.kind === "verify" ? keyed.find((t) => t.source === r.source) : void 0;
    const distinct = r.kind === "verify" && r.distinctCitations;
    const evidence2 = keyed.find(
      (t) => t.delivered === keyed.at(-1)?.delivered && t.message.via === r.via && t.message.believes[r.key] === current2.value && (!distinct || prior?.message.citation && t.message.citation && prior.message.citation !== t.message.citation)
    );
    return { current: current2, evidence: evidence2, prior, distinct };
  }
  function react(a, events, reports) {
    const r = a.reaction, actor = a.actor;
    const wait = (key3) => ({
      messages: [],
      sources: [],
      issue: { kind: "belief", key: key3 }
    });
    const selection = reactionReports(r, reports);
    if (!selection) return wait(r.key);
    const { current: current2, evidence: evidence2, prior, distinct } = selection;
    if (!evidence2) return wait(distinct ? "\u4E0D\u540C\u7F72\u540D/" + r.via : r.via);
    if (r.kind === "forward") {
      const sources2 = [evidence2.source];
      if (r.trust) {
        const trust2 = trustHistory(reports).get(r.trust.person);
        if ((trust2?.score ?? 0) < r.trust.min) return wait("trust/" + r.trust.person);
        sources2.push(...trust2?.sources ?? []);
      }
      return {
        sources: sources2,
        messages: r.to.map((to) => ({
          to,
          via: r.channel,
          delay: r.delay,
          ...r.cite && evidence2.message.citation && { citation: evidence2.message.citation },
          believes: { [r.key]: current2.value }
        }))
      };
    }
    const person = events.find((e) => e.id === r.source)?.actor;
    if (!prior || !person || prior.delivered >= evidence2.delivered) return wait(r.source);
    const agrees = prior.message.believes[r.key] === current2.value;
    const memory = {
      note: r.key + (agrees ? "\u4E0E\u5148\u524D\u4F20\u8A00\u543B\u5408" : "\u4E0E\u5148\u524D\u4F20\u8A00\u77DB\u76FE"),
      trust: { person, delta: agrees ? r.reward : -r.penalty }
    };
    return { sources: [r.source, evidence2.source], messages: [{ to: actor, via: "\u6838\u5BF9\u6D88\u606F", memory }] };
  }

  // src/engine/planner.ts
  var matches = (facts2, needs) => Object.entries(needs).every(([k, v]) => Object.hasOwn(facts2, k) && facts2[k] === v);
  var signature = (state) => JSON.stringify(Object.entries(state).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  function plan(world, events, goal, at) {
    return search(world, events, goal, at, at);
  }
  function goalProgress(world, events, goal, through) {
    return search(world, events, goal, through + 1, through);
  }
  function search(world, events, goal, at, knownThrough, prefix4) {
    const checks = /* @__PURE__ */ new Map();
    let previousStage;
    let completed;
    let withdrawal;
    let activation;
    const result2 = (state, steps = []) => ({
      goal: goal.id,
      state,
      steps,
      ...previousStage && { previous: previousStage },
      ...completed && { completed },
      ...checks.size && { trust: [...checks.values()] },
      ...withdrawal && { withdrawal },
      ...activation && { activation }
    });
    if (goal.motive) {
      const { id: id2, stage } = goal.motive;
      const finish = (key3) => events.find(
        (e) => e.goal === key3 && e.actor === goal.actor && e.status === "success" && e.at < at && e.decision?.milestone
      )?.id;
      if (stage > 1) {
        const prior = world.goals?.find((g) => g.motive?.id === id2 && g.motive.stage === stage - 1);
        previousStage = prior && finish(prior.id);
        if (!previousStage) return result2(at > goal.until ? "expired" : "locked");
      }
      completed = finish(goal.id);
      if (completed) return result2("satisfied");
    }
    if (goal.paused) return result2("paused");
    if (at < goal.at) return result2("waiting");
    const cutoff = Math.min(knownThrough, goal.until);
    const reports = prefix4?.reports ?? received(
      events.filter((e) => e.at < at && e.at <= goal.until),
      goal.actor,
      cutoff
    );
    const trigger = goal.trigger;
    if (trigger) {
      const exact2 = trigger.exact;
      const addressed = exact2 && events.find((e) => e.id === exact2.source)?.messages[exact2.index];
      const receipt = reports.find(
        ({ message, source, delivered }) => (!exact2 || source === exact2.source && delivered === exact2.delivered && message === addressed) && message.via === trigger.via && matches(message.believes ?? {}, trigger.believes ?? {})
      );
      if (!receipt) return result2(at > goal.until ? "expired" : "dormant");
      activation = {
        source: receipt.source,
        delivered: receipt.delivered,
        ...exact2 && { index: exact2.index }
      };
    }
    const cancel = goal.withdraw;
    if (cancel) {
      const since = Math.max(goal.at, activation?.delivered ?? 0);
      const notice = reports.find(
        ({ delivered, message }) => delivered >= since && message.via === cancel.via && matches(message.believes ?? {}, cancel.believes ?? {})
      );
      if (notice) {
        withdrawal = { source: notice.source, delivered: notice.delivered };
        return result2("withdrawn");
      }
    }
    const memory = reportBeliefs(reports);
    const initial = Object.fromEntries([...memory].map(([k, v]) => [k, v.value]));
    if (!goal.motive && matches(initial, goal.target)) return result2("satisfied");
    if (at > goal.until) return result2("expired");
    const opinions2 = trustHistory(reports);
    function allowed(gate2, rule2) {
      if (!gate2) return true;
      const { score: score2, sources: sources2 } = opinions2.get(gate2.person) ?? { score: 0, sources: [] };
      checks.set(rule2 ?? "", { ...gate2, score: score2, sources: sources2, ...rule2 && { rule: rule2 } });
      return score2 >= gate2.min;
    }
    if (!allowed(goal.trust)) return result2("suspended");
    if (goal.motive && matches(initial, goal.target)) return result2("ready");
    const rules = (world.rules ?? []).filter((r) => r.actor === goal.actor && (!trigger?.exact || trigger.exact.rule === r.id)).sort((a, b) => a.id < b.id ? -1 : 1);
    const failed = new Set(
      (prefix4?.failures ?? events).filter(
        (e) => e.actor === goal.actor && e.status === "failed" && e.at < at && e.issues.some((issue) => issue.kind !== "busy") && e.decision?.beliefs === signature(initial)
      ).map((e) => e.decision?.rule)
    );
    const queue = [{ state: initial, elapsed: 0, cost: 0, steps: [] }];
    const seen2 = /* @__PURE__ */ new Map();
    let count2 = 0;
    while (queue.length) {
      if (++count2 > 256) return result2("limited");
      queue.sort((a, b) => a.cost - b.cost || a.steps.length - b.steps.length);
      const { state, elapsed, cost, steps } = queue.shift();
      if (matches(state, goal.target)) return result2("planned", steps);
      const key3 = signature(state);
      if ((seen2.get(key3) ?? Infinity) <= elapsed || at + elapsed > goal.until) continue;
      seen2.set(key3, elapsed);
      for (const r of rules) {
        if (!matches(state, r.needs) || !steps.length && failed.has(r.id)) continue;
        if (r.interruptWhen && matches(state, r.interruptWhen)) continue;
        if (!allowed(r.trust, r.id)) continue;
        const finish = elapsed + (r.duration ?? 0);
        if (at + finish > goal.until) continue;
        const next = { ...state, ...r.sets };
        let enough = true;
        for (const [key4, amount] of [...Object.entries(r.consume ?? {}), ...Object.entries(r.produce ?? {})]) {
          const stock2 = state[key4];
          const balance = Number(stock2) + (Object.hasOwn(r.produce ?? {}, key4) ? amount : -amount);
          if (typeof stock2 !== "number" || balance < 0 || !world.domains[key4].includes(balance)) {
            enough = false;
            break;
          }
          next[key4] = balance;
        }
        if (!enough) continue;
        queue.push({ state: next, elapsed: finish + 1, cost: cost + (r.cost ?? 1), steps: [...steps, r.id] });
        if (queue.length > 1024) return result2("limited");
      }
    }
    return result2("waiting");
  }
  function driveProgress(world, events, action3, at) {
    const cutoff = Math.min(at, action3.until);
    const review = assess(action3, events, cutoff);
    const score2 = at > cutoff && !["satisfied", "withdrawn"].includes(review.state) ? { ...review, state: "expired" } : review;
    const next = score2.state === "active" ? goalProgress(
      world,
      events,
      {
        id: action3.id,
        actor: action3.actor,
        at: action3.at,
        until: action3.until,
        target: score2.pursuit?.target ?? action3.policy.target
      },
      at
    ) : void 0;
    const state = next?.state === "expired" ? "expired" : next && next.state !== "planned" ? "blocked" : score2.state;
    return { score: score2, next, state };
  }
  function planningWindow(world) {
    const boxes = /* @__PURE__ */ new Map();
    const failures = /* @__PURE__ */ new Map();
    const waiting = /* @__PURE__ */ new Map();
    const earliest = /* @__PURE__ */ new Map();
    const goals2 = (world.goals ?? []).filter((g) => !g.paused);
    const drives2 = world.actions.filter((a) => a.policy?.target);
    const actors = new Set(goals2.map((g) => g.actor));
    for (const a of world.actions) if (a.actor && (a.expects || a.policy || a.reaction)) actors.add(a.actor);
    function upperBound(box, at) {
      if (!box.length || box[box.length - 1].delivered <= at) return box.length;
      let low = 0, high = box.length;
      while (low < high) {
        const mid = low + high >>> 1;
        if (box[mid].delivered <= at) low = mid + 1;
        else high = mid;
      }
      return low;
    }
    function inbox(actor, at) {
      const box = boxes.get(actor) ?? [];
      const stop = upperBound(box, at);
      return stop === box.length ? box : box.slice(0, stop);
    }
    for (const g of goals2) {
      if (!g.trigger) continue;
      const channels = waiting.get(g.actor) ?? /* @__PURE__ */ new Map();
      const list4 = channels.get(g.trigger.via) ?? [];
      list4.push(g);
      channels.set(g.trigger.via, list4);
      waiting.set(g.actor, channels);
    }
    return {
      drives: drives2,
      inbox,
      failures,
      commit(event) {
        if (event.status !== "failed" || !event.actor || !actors.has(event.actor)) return;
        const failed = failures.get(event.actor) ?? [];
        failed.push(event);
        failures.set(event.actor, failed);
      },
      record(event, index, delivered) {
        const m = event.messages[index];
        if (!actors.has(m.to)) return;
        const box = boxes.get(m.to) ?? [];
        box.splice(upperBound(box, delivered), 0, { delivered, source: event.id, message: m });
        boxes.set(m.to, box);
        const candidates = waiting.get(m.to)?.get(m.via);
        if (!candidates) return;
        for (const g of candidates) {
          const eligible = Math.max(event.at + 1, delivered, g.at);
          if (eligible > g.until || eligible >= (earliest.get(g) ?? Infinity)) continue;
          const { exact: exact2, believes } = g.trigger;
          if (exact2 && (exact2.source !== event.id || exact2.index !== index || exact2.delivered !== delivered))
            continue;
          if (!matches(m.believes ?? {}, believes ?? {})) continue;
          earliest.set(g, eligible);
        }
      },
      candidates(at) {
        return goals2.filter(
          (g) => g.at <= at && at <= g.until && (!g.trigger || (earliest.get(g) ?? Infinity) <= at)
        );
      }
    };
  }
  function intents(world, events, at, window3) {
    const chosen = /* @__PURE__ */ new Map();
    const dynamic = drives(window3.drives, events, at, window3.inbox);
    const goals2 = [...window3.candidates(at), ...dynamic.goals].sort(
      (a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.until - b.until || (a.id < b.id ? -1 : 1)
    );
    for (const goal of goals2) {
      const actor = goal.actor;
      if (chosen.has(actor)) continue;
      const reports = window3.inbox(actor, at);
      const proposal = search(world, events, goal, at, at, {
        reports,
        failures: window3.failures.get(actor) ?? []
      });
      if (proposal.state === "ready") {
        chosen.set(actor, {
          id: "@plan/" + JSON.stringify([at, actor, goal.id, null]),
          at,
          actor,
          goal: goal.id,
          priority: goal.priority,
          expects: goal.target,
          decision: {
            milestone: true,
            rule: "\u786E\u8BA4\u76EE\u6807",
            steps: [],
            beliefs: signature(goal.target),
            previous: proposal.previous,
            trust: proposal.trust,
            activation: proposal.activation
          },
          fragment: { track: goal.motive.thread, title: actor + "\u786E\u8BA4\u76EE\u6807\u5DF2\u8FBE\u6210", detail: goal.id }
        });
        continue;
      }
      if (proposal.state !== "planned") continue;
      const motivation = dynamic.reasons.get(goal.id);
      const pursuit = motivation?.pursuit;
      const r = world.rules.find((rule2) => rule2.id === proposal.steps[0]);
      const state = Object.fromEntries([...reportBeliefs(reports)].map(([k, v]) => [k, v.value]));
      chosen.set(actor, {
        id: "@plan/" + JSON.stringify([at, actor, goal.id, r.id]),
        at,
        actor,
        goal: goal.id,
        priority: goal.priority,
        expects: r.needs,
        needs: r.needs,
        sets: r.sets,
        uses: r.uses,
        ...r.duration && { duration: r.duration },
        ...r.consume && { consume: r.consume },
        ...r.produce && { produce: r.produce },
        ...r.interruptWhen && { interruptWhen: r.interruptWhen },
        fragment: r.fragment ?? (pursuit ? { track: pursuit.thread, title: r.id, detail: goal.id } : goal.motive ? { track: goal.motive.thread, title: r.id, detail: goal.id } : void 0),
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
          ...goal.motive && proposal.steps.length === 1 && { milestone: true },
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
      for (const [key3, v] of Object.entries(facts2 ?? {})) {
        if (!key3 || !Object.hasOwn(world.domains, key3) || !world.domains[key3].includes(v) || !["boolean", "number", "string"].includes(typeof v) || typeof v === "number" && !Number.isFinite(v))
          throw Error(
            "Invalid value for " + key3 + " \xB7 " + (Object.hasOwn(world.domains, key3) ? "\u5141\u8BB8\u503C " + JSON.stringify(world.domains[key3].slice(0, 8)).slice(0, 150) : "\u5C5E\u6027\u5C1A\u672A\u5B9A\u4E49")
          );
      }
    }
    for (const list4 of [world.goals ?? [], world.rules ?? []]) {
      if (new Set(list4.map((x) => x.id)).size !== list4.length || list4.some((x) => !x.id || !x.actor))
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
        const exact2 = g.trigger.exact;
        if (exact2) {
          tick(exact2.index);
          if (!exact2.rule.trim() || !exact2.source.trim() || g.at !== g.until || tick(exact2.delivered) > g.at)
            throw Error("Invalid exact trigger " + g.id);
        }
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
      if (a.checkpoint) {
        const excluded = a.checkpoint.unless;
        const references2 = [...a.after ?? [], ...excluded];
        if (a.actor || !a.after?.length || !a.messages?.length || a.needs || a.sets || a.onFailure || a.choice || a.uses || a.produce || a.decision || a.goal || a.until !== void 0 || excluded.length > 32 || new Set(references2).size !== references2.length || references2.some((id2) => {
          const origin = byId2.get(id2);
          return !origin || origin.repeat || origin.at >= a.at;
        }))
          throw Error("Invalid checkpoint " + a.id);
      }
      if (a.policy) {
        const { target, gains, fears, trust: trust2, notice, influences: influences2 } = a.policy;
        if (influences2) {
          const fields5 = new Set(influences2.map((f) => JSON.stringify([f.person, f.aspect, f.value])));
          if (!influences2.length || influences2.length > 16 || fields5.size !== influences2.length || influences2.some(
            (f) => !f.person.trim() || !f.aspect.trim() || !["string", "boolean", "number"].includes(typeof f.value) || typeof f.value === "number" && !Number.isFinite(f.value) || !Number.isInteger(f.weight) || f.weight < 1 || f.weight > 100
          ))
            throw Error("Invalid influence " + a.id);
        }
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
      for (const result2 of [a, a.onFailure]) {
        values(result2?.sets);
        for (const m of result2?.messages ?? []) {
          if (!m.to || !m.via) throw Error("Invalid message");
          if (m.citation !== void 0 && (!m.citation.trim() || m.citation !== m.citation.trim() || m.citation.length > 80))
            throw Error("Invalid citation");
          if (m.memory) {
            const { note: note2, trust: trust2, attitude } = m.memory;
            if (attitude && (!attitude.person.trim() || !Object.keys(attitude.aspects).length || Object.entries(attitude.aspects).some(
              ([key3, v]) => !key3.trim() || !["boolean", "string", "number"].includes(typeof v) || typeof v === "number" && !Number.isFinite(v)
            )))
              throw Error("Invalid attitude");
            if (!note2.trim() || trust2 && (!trust2.person.trim() || !Number.isInteger(trust2.delta) || Math.abs(trust2.delta) > 100))
              throw Error("Invalid memory");
          }
          tick(m.delay ?? 0);
          values(m.believes);
        }
      }
    }
    const visited = /* @__PURE__ */ new Set();
    const path = [];
    function visit2(id2) {
      if (visited.has(id2)) return;
      const a = byId2.get(id2);
      if (!a) throw Error("Unknown prerequisite " + id2);
      if (path.includes(id2))
        throw Error("Dependency cycle: " + [...path.slice(path.indexOf(id2)), id2].join(" -> "));
      path.push(id2);
      for (const parent of a.after ?? []) {
        if (byId2.get(parent)?.repeat) throw Error("Prerequisite must name a single action");
        visit2(parent);
      }
      path.pop();
      visited.add(id2);
    }
    for (const a of world.actions) visit2(a.id);
    return byId2;
  }
  function compare(a, b) {
    return Number(Boolean(a.actor)) - Number(Boolean(b.actor)) || (b.priority ?? 0) - (a.priority ?? 0) || (a.until ?? Infinity) - (b.until ?? Infinity) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  }
  function inspect(required, state, subjective = false) {
    const issues = [];
    const sources2 = /* @__PURE__ */ new Set();
    for (const [key3, expected] of Object.entries(required ?? {})) {
      const current2 = state.get(key3);
      if (current2) sources2.add(current2.source);
      if (current2?.value !== expected) {
        issues.push({
          kind: subjective ? "belief" : current2 ? "mismatch" : "unknown",
          key: key3,
          expected,
          ...current2 && { actual: current2.value, source: current2.source }
        });
      }
    }
    return { issues, sources: [...sources2] };
  }
  function group(a) {
    return JSON.stringify([a.actor, a.choice]);
  }
  function resolve(world, run, at, previous, taken, reality, due, active2, planning) {
    const waiting = [];
    const attempts = settle(run, at, active2, reality);
    const actors = new Map(active2.map((e) => [e.actor, e]));
    const occupied = new Map(active2.flatMap((e) => e.occupation.resources.map((key3) => [key3, e])));
    const working = /* @__PURE__ */ new Map();
    const reserved = /* @__PURE__ */ new Map();
    const options = intents(world, run.events, at, planning);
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
      const evaluation = assessReports(a, run.events, at, planning.inbox(a.actor, at));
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
        a.actor && a.expects ? reportBeliefs(planning.inbox(a.actor, at)) : /* @__PURE__ */ new Map(),
        true
      );
      const pending = (a.after ?? []).filter((id2) => previous.get(id2)?.status !== "success").map((key3) => ({ kind: "prerequisite", key: key3 }));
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
      const reaction = a.reaction && !expired && !pending.length ? react(a, run.events, planning.inbox(a.actor, at)) : void 0;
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
        for (const key3 of /* @__PURE__ */ new Set([
          ...a.uses ?? [],
          ...Object.keys(a.sets ?? {}),
          ...Object.keys(debit),
          ...Object.keys(credit)
        ])) {
          const holder2 = occupied.get(key3);
          if (holder2 && holder2.occupation.release !== a.id) {
            issues.push({ kind: "busy", key: key3, source: holder2.id });
            continue;
          }
          const other = reserved.get(key3);
          if (!other) continue;
          if (!a.actor && Object.hasOwn(a.sets ?? {}, key3))
            throw Error("Conflicting facts " + key3 + ": " + other + ", " + a.id);
          issues.push({ kind: "busy", key: key3, source: other });
        }
      }
      if (a.decision && a.actor) acted.add(a.actor);
      const status3 = expired ? "expired" : issues.length ? "failed" : "success";
      if (status3 !== "success" && a.decision?.pursuit) a.decision.pursuit.completed = false;
      const effect2 = expired ? void 0 : issues.length ? a.onFailure : a;
      if (status3 === "success" && a.actor) working.set(a.actor, a.duration ? "@start/" + a.id : a.id);
      for (const key3 of [
        ...Object.keys(effect2?.sets ?? {}),
        ...status3 === "success" ? [...Object.keys(debit), ...Object.keys(credit)] : []
      ]) {
        if (reserved.has(key3) || occupied.has(key3) && occupied.get(key3).occupation.release !== a.id)
          throw Error("Conflicting effects " + key3);
        reserved.set(key3, status3 === "success" && a.duration ? "@start/" + a.id : a.id);
      }
      if (status3 === "success")
        for (const key3 of a.uses ?? []) reserved.set(key3, a.duration ? "@start/" + a.id : a.id);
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
      for (const [key3, value3] of Object.entries(event.sets)) reality.set(key3, { key: key3, value: value3, source: event.id });
    }
  }
  function advance(world, horizon, options = {}) {
    const rounds = advanceRounds(world, horizon, options);
    let step = rounds.next();
    while (!step.done) step = rounds.next();
    return step.value;
  }
  function* advanceRounds(world, horizon, options = {}) {
    const definitions2 = check(world);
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
    const planning = planningWindow(world);
    function effects(e) {
      planning.commit(e);
      schedule2(e.at + 1);
      if (e.occupation) schedule2(e.occupation.until);
      for (const [index, m] of e.messages.entries()) {
        const delivered = e.at + (m.delay ?? 0);
        schedule2(delivered);
        planning.record(e, index, delivered);
      }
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
      while (scheduled.length && scheduled.at(-1).at <= next) {
        const a = scheduled.pop();
        if (a.policy?.notice) {
          const id2 = a.policy.notice;
          const outcome = previous.get(id2);
          const earlier = definitions2.get(id2);
          if (outcome ? outcome.status !== "success" || !outcome.messages.some((m) => m.to === a.actor) : !earlier.duration && earlier.until !== void 0 && earlier.until < next)
            continue;
        }
        if (a.checkpoint) {
          const succeeded = (id2) => previous.get(id2)?.status === "success";
          if (a.at !== next || !a.after.every(succeeded) || a.checkpoint.unless.some(succeeded)) continue;
        }
        due.push(a);
      }
      for (const template of cycles.get(next) ?? []) {
        due.push({ ...template, at: next, id: "@cycle/" + next + "/" + template.id, routine: template.id });
        enqueue(template, next);
      }
      cycles.delete(next);
      active2 = active2.filter((e) => e.occupation.until >= next);
      resolve(world, run, next, previous, taken, reality, due, active2, planning);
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
  function readWork(work2, log, cut = work2.passages.length) {
    return inspectWork(work2, log, cut).review;
  }
  function inspectWork(work2, log, cut = work2.passages.length) {
    if (work2.world !== log.world || work2.branch !== log.branch) throw Error("Wrong world edition");
    if (tick(cut) > work2.passages.length) throw Error("Invalid cut");
    const status3 = new Map(log.events.map((e) => [e.id, e.status]));
    const matches2 = (p) => status3.get(p.event) === (p.outcome ?? "success");
    const published = work2.passages.slice(0, cut);
    const positions = new Map(work2.passages.map((p, i) => [p.id, i + 1]));
    if (positions.size !== work2.passages.length) throw Error("Duplicate passage");
    const stale = published.filter((p) => !matches2(p)).map((p) => p.id);
    const valid = published.filter(matches2);
    function check2(a) {
      const pos = positions.get(a.passage);
      if (pos === void 0) return -1;
      if (pos > cut) return 0;
      const p = published[pos - 1];
      return matches2(p) && p.version === a.version && a.quote.trim() && p.text.includes(a.quote) ? pos : -1;
    }
    const checks = [];
    const promises = work2.promises.flatMap((p, index) => {
      const seed = check2(p.seed);
      if (!seed) return [];
      const evidence2 = p.evidence.map((a) => a ? check2(a) : 0);
      const payoff = p.payoff ? check2(p.payoff) : 0;
      checks.push({ index, seed, evidence: evidence2, payoff });
      const anchors2 = [p.seed, ...p.evidence, ...p.payoff ? [p.payoff] : []].flatMap(
        (a) => a && check2(a) > 0 ? [published[check2(a) - 1].event] : []
      );
      const broken = seed < 0 || evidence2.some((i) => i < 0) || payoff < 0 || payoff > 0 && (payoff < p.earliest || payoff <= seed || evidence2.some((i) => i === 0 || i > payoff));
      const state = broken ? "\u5F85\u590D\u6838" : payoff ? "\u5DF2\u56DE\u6536" : evidence2.every((i) => i > 0) && cut >= p.earliest ? "\u53EF\u56DE\u6536" : cut >= p.due ? "\u5F85\u8DDF\u8FDB" : "\u5DF2\u57CB\u8BBE";
      return [{ title: p.question, state, anchors: anchors2, overdue: cut >= p.due && state !== "\u5DF2\u56DE\u6536" }];
    });
    return {
      checks,
      review: { work: work2.id, cut, stale, disclosed: [...new Set(valid.flatMap((p) => p.reveals))], promises }
    };
  }

  // src/plugins/society.ts
  var name = id.max(60);
  var tick2 = external_exports.number().int().min(0).max(1e6);
  var window2 = { at: tick2, until: tick2 };
  var member = external_exports.object({ actor: name, role: name, at: tick2.default(0), until: tick2.default(1e6) }).strict();
  var faction = external_exports.object({ id: name, purpose: id, members: external_exports.array(member).min(1).max(100) }).strict();
  var report = external_exports.object({
    id: name,
    faction: name,
    actor: name,
    role: name,
    via: id,
    key: id,
    channel: id,
    cite: external_exports.boolean().optional(),
    delay: tick2,
    ...window2,
    trust: external_exports.object({ person: id, min: external_exports.number().int().min(-100).max(100) }).strict().optional()
  }).strict();
  var score = external_exports.number().int().min(1).max(100);
  var audit = external_exports.object({
    id: name,
    actor: name,
    report: name,
    via: id,
    reward: score,
    penalty: score,
    distinctCitations: external_exports.boolean().optional(),
    ...window2
  }).strict();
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
  function memberships(p) {
    return p.extensions?.society ? read(p).factions : [];
  }
  function edit(p, update) {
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
    for (const list4 of [factions, reports, audits])
      if (new Set(list4.map((t) => t.id)).size !== list4.length) throw Error("\u52BF\u529B\u3001\u5185\u62A5\u6216\u6838\u5BF9\u7F16\u53F7\u91CD\u590D");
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
              ...r.cite && { cite: true },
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
          ...a.distinctCitations && { distinctCitations: true },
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
  function socialReactions(p) {
    return new Map(compile(read(p)).map((a) => [a.id, a.reaction]));
  }
  function status(view2, at = view2.through) {
    const data = read(view2.project);
    const events = new Map(view2.events.filter((e) => e.at <= at).map((e) => [e.id, e]));
    const definitions2 = compile(data);
    const rows2 = definitions2.flatMap((a) => {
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
    const forwarding = new Map(rows2.map((r) => [r.id, r.key]));
    function trace(source, key3) {
      const path = [];
      let e = events.get(source);
      while (e) {
        path.push(e.id);
        if (forwarding.get(e.id) !== key3) return { path, root: e.informedBy.length ? void 0 : e.id };
        const parent = events.get(e.informedBy[0]);
        if (!parent || parent.at >= e.at) break;
        e = parent;
      }
      return { path, root: void 0 };
    }
    const verifications = data.audits.filter((a) => a.at <= at).map((a) => {
      const e = events.get(verify(a.id));
      const audit2 = { id: a.id, actor: a.actor, report: a.report, event: e?.id, at: e?.at ?? a.at };
      if (!e || e.status !== "success")
        return { ...audit2, state: e ? "expired" : "pending", original: void 0, comparison: void 0 };
      const key3 = data.reports.find((r) => r.id === a.report).key;
      const original2 = trace(e.informedBy[0], key3);
      const comparison = trace(e.informedBy[1], key3);
      const state = !original2.root || !comparison.root ? "unresolved" : original2.root === comparison.root ? "shared" : "distinct";
      return { ...audit2, state, key: key3, original: original2, comparison, delta: e.messages[0]?.memory?.trust?.delta };
    });
    return { ...data, rows: rows2, verifications };
  }
  var resultLabels = {
    pending: "\u7B49\u5F85\u6838\u5BF9",
    expired: "\u6838\u5BF9\u903E\u671F",
    shared: "\u540C\u4E00\u6765\u6E90\u4E8B\u4EF6",
    distinct: "\u4E0D\u540C\u6765\u6E90\u4E8B\u4EF6",
    unresolved: "\u6765\u6E90\u672A\u660E"
  };
  function opinions(view2, at) {
    const actors = reportsByActor(view2.events, at, (m) => !!m.memory?.trust);
    return [...actors].flatMap(
      ([actor, reports]) => [...trustHistory(reports)].map(([person, value3]) => ({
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
    nodes: ["faction", "dispatch", "trust", "verification"],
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
        (p, c) => edit(p, (d) => {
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
        (p, c) => edit(p, (d) => put(d.factions, c.item, byId))
      ),
      "dispatch.put": operation(
        external_exports.object({ op: external_exports.literal("dispatch.put"), item: report }).strict(),
        "dispatch.put(item:{id,faction,actor,role,via,key,channel,delay,at,until,trust?,cite?}) \u6309\u804C\u8D23\u8F6C\u8FF0\u4E00\u4E2A\u5C5E\u6027\u3002cite \u4E3A\u771F\u624D\u8F6C\u4EA4\u6D88\u606F\u660E\u786E\u516C\u5F00\u7684 citation \u7F72\u540D",
        (p, c) => edit(p, (d) => put(d.reports, c.item, byId))
      ),
      "verify.put": operation(
        external_exports.object({ op: external_exports.literal("verify.put"), item: audit }).strict(),
        "verify.put(item:{id,actor,report,via,reward,penalty,at,until,distinctCitations?}) \u5956\u60E9\u4E3A\u6B63\u6570\u3002distinctCitations \u8981\u6C42\u524D\u540E\u5747\u6709\u4E14\u7F72\u540D\u4E0D\u540C\u3002\u4F5C\u8005\u7528 verification \u67E5\u5B9E\u9645\u8F6C\u8FF0\u8DEF\u5F84",
        (p, c) => edit(p, (d) => put(d.audits, c.item, byId))
      )
    },
    removals: {
      faction: (p, id2) => edit(p, (d) => removeById(d.factions, id2)),
      dispatch: (p, id2) => edit(p, (d) => removeById(d.reports, id2)),
      verify: (p, id2) => edit(p, (d) => removeById(d.audits, id2))
    },
    simulation: { version, compile },
    checks: {
      verification: condition(
        external_exports.object({
          kind: external_exports.literal("verification"),
          id,
          state: external_exports.enum(["pending", "expired", "shared", "distinct", "unresolved"])
        }).strict(),
        "verification(id,state) pending/expired/shared/distinct/unresolved \u53EA\u6838\u5BF9\u8F6C\u8FF0\u7684\u6765\u6E90\u4E8B\u4EF6\uFF0C\u4E0D\u80FD\u8BC1\u660E\u6D88\u606F\u5C5E\u5B9E",
        (v, c) => {
          const row2 = status(v).verifications.find((r) => r.id === c.id);
          return { ok: row2?.state === c.state, actual: row2?.state, source: row2?.event };
        }
      ),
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
    graph(v, at, { add: add2, edge }) {
      const { factions, rows: rows2, verifications } = status(v, at);
      for (const f of factions) {
        const members = f.members.filter((m) => active(m, at));
        const ref = add2("faction", f.id, f.id, { ...f, members }, f.purpose);
        for (const m of members) edge(add2("character", m.actor), ref, "member");
      }
      for (const row2 of rows2) {
        const node = add2("dispatch", row2.id, row2.key, row2, row2.actor + " \u2192 " + row2.to, void 0, row2.state);
        edge("faction:" + row2.group, node, "dispatch");
        edge(add2("character", row2.actor), node, "sender");
        edge(node, add2("character", row2.to), "recipient");
        if (row2.event) edge(node, "event:" + row2.event, "outcome");
      }
      for (const row2 of verifications) {
        const ref = add2("verification", row2.id, row2.id, row2, resultLabels[row2.state], row2.at, row2.state);
        edge(add2("character", row2.actor), ref, "verifies");
        if (row2.event) edge(ref, "event:" + row2.event, "outcome");
        for (const side2 of ["original", "comparison"])
          for (const event of row2[side2]?.path ?? []) edge("event:" + event, ref, side2, event);
      }
      for (const t of opinions(v, at)) {
        const ref = add2(
          "trust",
          JSON.stringify([t.actor, t.person]),
          t.actor + " \u2192 " + t.person,
          t,
          String(t.score)
        );
        edge(add2("character", t.actor), ref, "opinion");
        edge(ref, add2("character", t.person), "about");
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
          const { factions, rows: rows2, verifications } = status(v);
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
            ...verifications.map((r) => ({
              title: r.actor + "\u6838\u5BF9" + r.report + " \xB7 " + resultLabels[r.state],
              detail: r.state === "shared" ? "\u4E24\u8DEF\u8BF4\u6CD5\u6765\u81EA\u540C\u4E00\u4E8B\u4EF6\uFF0C\u53EF\u80FD\u662F\u91CD\u590D\u8F6C\u8FF0" : r.id,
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
    const member3 = read(p).factions.find((f) => f.id === faction2)?.members.find((m) => m.actor === actor);
    if (!member3 || member3.at > at || member3.until < until)
      throw Error("\u884C\u52A8\u8D85\u51FA\u6210\u5458\u4EFB\u671F " + actor + " / " + faction2);
    return member3;
  }

  // src/plugins/agency.ts
  var weights = external_exports.record(id, external_exports.number().int().min(0).max(100));
  var profile = external_exports.object({ id, values: weights, fears: weights, limits: external_exports.array(id).max(64) }).strict();
  var tick3 = external_exports.number().int().min(0).max(1e6);
  var factors = external_exports.object({ benefits: external_exports.array(id).max(32), risks: external_exports.array(id).max(32) }).strict();
  var drive = factors.extend({
    id: id.max(120),
    actor: id,
    faction: id.optional(),
    at: tick3,
    until: tick3,
    when: goalSpec.shape.target,
    target: goalSpec.shape.target,
    commitment,
    influences,
    trust: goalSpec.shape.trust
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
  function edit2(p, update) {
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
          ...d.influences && { influences: d.influences },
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
    const events = view2.events.filter((e) => e.at <= at);
    return compile2(p).filter((a) => a.at <= at || at === view2.through).map((a) => {
      const { score: score2, next, state } = driveProgress(p, events, a, at);
      const latest2 = events.filter((e) => e.goal === a.id).at(-1);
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
        for (const factor of d.influences ?? []) link("character", factor.person, source, "influences.person");
        link("faction", d.faction, source, "faction");
        link("thread", d.commitment?.thread, source, "commitment.thread");
      }
    },
    commands: {
      "profile.put": operation(
        external_exports.object({ op: external_exports.literal("profile.put"), item: profile }).strict(),
        "profile.put(item:{id,values:{\u6807\u7B7E:0..100},fears:{\u6807\u7B7E:0..100},limits:[\u6807\u7B7E]}) id \u7528\u4EBA\u7269\u540D\u6216 faction:\u52BF\u529B\u540D",
        (p, c) => edit2(p, (d) => put(d.profiles, c.item, byId))
      ),
      "drive.put": operation(
        external_exports.object({ op: external_exports.literal("drive.put"), item: drive }).strict(),
        "drive.put(item:{id,actor,faction?,at,until,when,target,benefits:[\u6807\u7B7E],risks:[\u6807\u7B7E],trust?,influences?:[{person,aspect,value,weight}],commitment?:{thread,milestones:[\u4E8B\u5B9E\u96C6],withdrawVia?}}) \u914D\u5957 rule.put\u3002\u672C\u4EBA\u5F53\u524D\u5BF9\u4ED6\u4EBA\u7684\u6001\u5EA6\u543B\u5408\u65F6\u52A0 1\u2013100 \u5206",
        (p, c) => edit2(p, (d) => put(d.drives, c.item, byId))
      )
    },
    removals: {
      drive: (p, id2) => edit2(p, (d) => removeById(d.drives, id2)),
      profile: (p, id2) => edit2(p, (d) => removeById(d.profiles, id2))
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
    graph(v, at, { add: add2, edge }) {
      const data = agencyData(v.project);
      for (const p of data.profiles) {
        const ref = add2("profile", p.id, p.id, p);
        edge(p.id.startsWith("faction:") ? p.id : add2("character", p.id), ref, "values");
      }
      for (const d of drivesAt(v, at)) {
        const summary = [
          label[d.state],
          d.pursuit && "\u9636\u6BB5 " + d.pursuit.stage + "/" + d.pursuit.total,
          d.revision && "\u6539\u9053 " + d.revision + " \u2192 " + d.rule,
          d.steps.join(" \u2192 ")
        ].filter(Boolean).join(" \xB7 ");
        const ref = add2("drive", d.id, d.id, d, summary, void 0, d.state);
        if (d.pursuit) {
          edge(ref, add2("thread", d.pursuit.thread), "pursues");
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

  // src/project/receipts.ts
  var key = (source, index) => JSON.stringify([source, index]);
  function decisionReads(events, project2) {
    const goals2 = new Map(project2?.goals?.map((g) => [g.id, g]));
    const rules = new Map(project2?.rules?.map((r) => [r.id, r]));
    const actions = new Map(project2?.actions?.map((a) => [a.id, a]));
    const starts = new Map(events.filter((e) => e.occupation).map((e) => [e.occupation.release, e]));
    const cache2 = /* @__PURE__ */ new Map();
    const drives2 = new Map(
      (project2?.extensions?.agency ? agencyData(project2).drives : []).map((d) => ["agency:" + d.id, d])
    );
    const reactions = project2?.extensions?.society ? socialReactions(project2) : void 0;
    const fields5 = /* @__PURE__ */ new Map();
    for (const e of events)
      for (const [index, m] of (e.messages ?? []).entries()) {
        for (const field4 of Object.keys(m.believes ?? {})) {
          const name6 = keyField(m.to, field4);
          const list4 = fields5.get(name6) ?? [];
          list4.push({ delivered: e.at + (m.delay ?? 0), sent: e.at, source: e.id, index, message: m });
          fields5.set(name6, list4);
        }
      }
    function keyField(actor, field4) {
      return JSON.stringify([actor, field4]);
    }
    for (const list4 of fields5.values()) list4.reverse().sort((a, b) => b.delivered - a.delivered);
    function goalAt(e) {
      if (!e.goal) return;
      const drive2 = drives2.get(e.goal);
      if (!drive2) return goals2.get(e.goal);
      const { actor, at, until, commitment: commitment2 } = drive2;
      const stage = e.decision?.pursuit?.stage ?? 1;
      return { id: e.goal, actor, at, until, target: commitment2?.milestones[stage - 1] ?? drive2.target };
    }
    function relevant(e, check2) {
      if (!check2.rule || e.decision?.steps.includes(check2.rule)) return true;
      if (check2.score >= check2.min || !project2 || !e.goal) return false;
      const goal = goalAt(e);
      if (!goal || goal.actor !== e.actor) return false;
      if (!cache2.has(check2)) {
        const alternatives = project2.rules.map((r) => r.id === check2.rule ? { ...r, trust: void 0 } : r);
        const other = plan({ ...project2, rules: alternatives }, events, goal, starts.get(e.id)?.at ?? e.at);
        cache2.set(check2, other.state === "planned" && other.steps.includes(check2.rule));
      }
      return cache2.get(check2);
    }
    return (e) => {
      const a = actions.get(e.id) ?? (e.occupation && actions.get(e.occupation.release));
      const rule2 = e.decision?.steps.length ? rules.get(e.decision.rule) : void 0;
      const goal = goalAt(e);
      const drive2 = e.goal ? drives2.get(e.goal) : void 0;
      const trigger = goal?.trigger;
      const expects = a?.expects ?? rule2?.needs ?? (e.decision?.milestone ? goal?.target : void 0);
      const at = starts.get(e.id)?.at ?? e.at;
      const available = (r) => r.delivered <= at && r.sent < at;
      const reaction = e.status === "success" && e.actor ? reactions?.get(e.id) : void 0;
      const selected = reaction && reactionReports(
        reaction,
        fields5.get(keyField(e.actor, reaction.key))?.filter(available).reverse() ?? []
      );
      const trust2 = (source, person) => reaction?.kind === "forward" && !!reaction.trust && reaction.trust.person === person && e.informedBy.includes(source) || !!e.decision?.trust?.some((t) => t.person === person && t.sources.includes(source) && relevant(e, t));
      const belief = (source, field4, delivered, index) => {
        const matches2 = (r) => r?.source === source && r.delivered === delivered && (index === void 0 || r.index === index);
        if (reaction) return reaction.key === field4 && (matches2(selected?.prior) || matches2(selected?.evidence));
        const activation = e.decision?.activation;
        if (activation?.source === source && activation.delivered === delivered && (index === void 0 || activation.index === void 0 || activation.index === index) && Object.hasOwn(trigger?.believes ?? {}, field4))
          return true;
        if (!e.actor) return false;
        const assessed = e.decision?.assessment?.sources.includes(source);
        const prerequisite = assessed && drive2 && (!e.decision?.previous && Object.hasOwn(drive2.when, field4) || drive2.commitment?.milestones.slice(0, (e.decision?.pursuit?.stage ?? 1) - 1).some((s) => Object.hasOwn(s, field4)));
        if (!prerequisite && !(expects ? Object.hasOwn(expects, field4) : !a && assessed)) return false;
        return matches2(fields5.get(keyField(e.actor, field4))?.find(available));
      };
      const attitude = (source, person, aspect, value3) => !!e.decision?.assessment?.influences?.some(
        (f) => f.source === source && f.person === person && f.aspect === aspect && f.value === value3
      );
      return { at, action: a ?? rule2, reaction, trigger, trust: trust2, belief, attitude };
    };
  }
  function authorSources(events, project2) {
    let reads;
    let origins;
    return (e) => {
      const checks = e.decision?.trust;
      if (!checks?.some((t) => t.rule && !e.decision.steps.includes(t.rule))) return e.informedBy;
      reads ??= decisionReads(events, project2);
      origins ??= new Map(events.map((event) => [event.id, event]));
      const use = reads(e);
      return e.informedBy.filter((source) => {
        if (!checks.some((c) => c.sources.includes(source)) || e.response?.source === source || e.decision?.activation?.source === source || e.decision?.previous === source || e.decision?.assessment?.sources.includes(source) || checks.some((c) => use.trust(source, c.person)))
          return true;
        const origin = origins.get(source);
        return origin?.messages.some(
          (m, i) => m.to === e.actor && Object.keys(m.believes ?? {}).some((k) => use.belief(source, k, origin.at + (m.delay ?? 0), i))
        );
      });
    };
  }
  function authorEvent(events, project2) {
    const sources2 = authorSources(events, project2);
    return (e) => {
      const informedBy = sources2(e);
      if (informedBy.length === e.informedBy.length) return e;
      return { ...e, informedBy, considered: e.informedBy.filter((s) => !informedBy.includes(s)) };
    };
  }
  function receiptUses(events, through, project2) {
    const result2 = /* @__PURE__ */ new Map();
    const reads = decisionReads(events, project2);
    const origins = /* @__PURE__ */ new Map();
    for (const e of events) {
      if (e.at > through) continue;
      origins.set(e.id, e);
      if (!e.actor || e.status === "expired") continue;
      const use = reads(e);
      for (const source of e.informedBy) {
        const origin = origins.get(source);
        if (!origin || origin.at >= use.at) continue;
        const response = e.response?.source === source ? e.response : void 0;
        const activation = e.decision?.activation?.source === source ? e.decision.activation : void 0;
        const direct = response ?? activation;
        const via = response?.via ?? use.trigger?.via;
        const matches2 = origin.messages.flatMap((m, index) => {
          const delivery2 = origin.at + (m.delay ?? 0);
          if (m.to !== e.actor || delivery2 > use.at) return [];
          if (direct) {
            if (direct.index !== void 0 && direct.index !== index) return [];
            if (delivery2 !== direct.delivered || via && m.via !== via) return [];
            if (activation && Object.entries(use.trigger?.believes ?? {}).some(([k, v]) => m.believes?.[k] !== v))
              return [];
          } else if (project2 && (use.action || e.goal || use.reaction)) {
            const known = Object.keys(m.believes ?? {}).some((k) => use.belief(source, k, delivery2, index));
            const trusted = use.trust(source, m.memory?.trust?.person);
            const update = m.memory?.attitude;
            const influenced = update && Object.entries(update.aspects).some(([k, v]) => use.attitude(source, update.person, k, v));
            if (!known && !trusted && !influenced) return [];
          }
          return [key(source, index)];
        });
        if (!matches2.length || matches2.length !== 1 && (direct || !use.reaction)) continue;
        if (direct) {
          const id2 = matches2[0];
          if (result2.get(id2)?.state !== "answered")
            result2.set(id2, { event: e, state: e.status === "success" ? "answered" : "attempted" });
        } else if (e.status === "success") {
          for (const id2 of matches2) if (!result2.has(id2)) result2.set(id2, { event: e, state: "acted" });
        }
      }
    }
    return ({ source, index }) => result2.get(key(source, index));
  }

  // src/project/sourceIndex.ts
  var sourceId = (ref) => ref.slice("event:".length);
  function beatsBySource(p) {
    const index = /* @__PURE__ */ new Map();
    for (const beat2 of p.beats ?? []) {
      for (const ref of beat2.sources) {
        const id2 = sourceId(ref);
        const group2 = index.get(id2) ?? [];
        group2.push(beat2);
        index.set(id2, group2);
      }
    }
    return index;
  }
  function describeChange(d) {
    const who = [d.actor, d.person].filter(Boolean).join("\u2192");
    const to = d.conflict ? "\u8BF4\u6CD5\u51B2\u7A81" : d.after ?? "\u89E3\u9664";
    return [who, d.kind === "belief" ? "\u76F8\u4FE1" : "", d.key, String(d.before ?? "\u672A\u5B9A") + " \u2192 " + String(to)].filter(Boolean).join(" ").slice(0, 160);
  }

  // src/project/evidence.ts
  function eventChanges(v, at = v.through, endpoints) {
    const index = /* @__PURE__ */ new Map();
    const facts2 = /* @__PURE__ */ new Map();
    const relations = /* @__PURE__ */ new Map();
    const reports = /* @__PURE__ */ new Map();
    const attached = /* @__PURE__ */ new Map();
    for (const r of v.project.relations ?? []) {
      if (!r.event) {
        const key3 = JSON.stringify([r.from, r.to]);
        if (r.ended) relations.delete(key3);
        else relations.set(key3, r.label);
      } else {
        const list4 = attached.get(r.event) ?? [];
        list4.push(r);
        attached.set(r.event, list4);
      }
    }
    for (const e of v.events) {
      if (e.at > at) continue;
      const changes = [];
      index.set(e.id, { changes, uses: [] });
      for (const [key3, after] of Object.entries(e.sets ?? {})) {
        const before = facts2.get(key3);
        if (before !== after) changes.push({ at: e.at, kind: "fact", key: key3, before, after });
        facts2.set(key3, after);
      }
      if (e.status === "success") {
        const relation2 = (from, to, after) => {
          const key3 = JSON.stringify([from, to]);
          const before = relations.get(key3);
          if (before === after) return;
          const change = { at: e.at, kind: "relation", key: from + " \u2192 " + to, before, after };
          changes.push(change);
          endpoints?.set(change, [from, to]);
          if (after === void 0) relations.delete(key3);
          else relations.set(key3, after);
        };
        const r = e.fragment?.relation;
        if (r) relation2("character:" + r[0], "character:" + r[1], r[2]);
        for (const item of attached.get(e.id) ?? [])
          relation2(item.from, item.to, item.ended ? void 0 : item.label);
        if (e.occupation)
          changes.push({ at: e.at, kind: "occupation", key: e.actor ?? e.id, after: e.occupation.release });
      }
      for (const m of e.messages ?? []) {
        const delivered = e.at + (m.delay ?? 0);
        if (delivered > at) continue;
        const report2 = (kind, key3, after, person) => {
          const group2 = JSON.stringify([kind, m.to, key3, person]);
          const items = reports.get(group2) ?? [];
          items.push({ kind, key: key3, after, at: delivered, actor: m.to, person, source: e.id });
          reports.set(group2, items);
        };
        for (const [key3, value3] of Object.entries(m.believes ?? {})) report2("belief", key3, value3);
        const { trust: trust2, attitude } = m.memory ?? {};
        if (trust2) report2("trust", "\u4FE1\u4EFB", trust2.delta, trust2.person);
        if (attitude)
          for (const [key3, value3] of Object.entries(attitude.aspects))
            report2("attitude", key3, value3, attitude.person);
      }
    }
    for (const list4 of reports.values()) {
      list4.sort((a, b) => a.at - b.at);
      let before = list4[0].kind === "trust" ? 0 : void 0;
      for (let i = 0; i < list4.length; ) {
        const { source: _, ...change } = list4[i];
        let end = i + 1;
        while (end < list4.length && list4[end].at === change.at) end++;
        const group2 = list4.slice(i, end);
        if (change.kind === "trust") {
          const sum = group2.reduce((n, r) => n + Number(r.after), Number(before));
          change.after = Math.min(100, Math.max(-100, sum));
        } else if (group2.some((r) => r.after !== change.after)) {
          change.after = void 0;
          change.conflict = true;
        }
        if (change.after !== before) {
          for (const id2 of new Set(
            group2.filter((r) => r.kind !== "trust" || r.after !== 0).map((r) => r.source)
          ))
            index.get(id2).changes.push({ ...change, before });
        }
        before = change.after;
        i = end;
      }
    }
    for (const item of index.values()) item.changes.sort((a, b) => a.at - b.at);
    return index;
  }
  function eventEvidence(v, at = v.through) {
    const index = eventChanges(v, at);
    const reads = decisionReads(v.events, v.project);
    const lastWriter = /* @__PURE__ */ new Map();
    const events = new Map(v.events.map((e) => [e.id, e]));
    let cursor2 = 0;
    for (const e of v.events) {
      if (e.at > at || e.status === "expired") continue;
      while (cursor2 < v.events.length && v.events[cursor2].at < e.at) {
        const prior = v.events[cursor2++];
        for (const key3 of Object.keys(prior.sets ?? {})) lastWriter.set(key3, prior.id);
      }
      const use = reads(e);
      const a = use.action;
      for (const via of ["cause", "observation"]) {
        for (const source of via === "cause" ? e.causes : e.informedBy) {
          let related2 = function(d) {
            if (d.at > e.at) return false;
            if (via === "observation") {
              if (!d.actor || d.actor !== e.actor || d.conflict || d.at > use.at) return false;
              if (report2 && response?.delivered === d.at) {
                if (d.kind === "belief" && Object.hasOwn(report2.believes ?? {}, d.key)) return true;
                if (d.kind === "trust" && report2.memory?.trust?.person === d.person) return true;
                const attitude = report2.memory?.attitude;
                if (d.kind === "attitude" && attitude?.person === d.person && Object.hasOwn(attitude?.aspects ?? {}, d.key))
                  return true;
              }
              if (d.kind === "trust") return use.trust(source, d.person);
              if (d.kind === "attitude") return use.attitude(source, d.person, d.key, d.after);
              return d.kind === "belief" && use.belief(source, d.key, d.at);
            }
            if (d.kind !== "fact" || lastWriter.get(d.key) !== source) return false;
            if (e.issues.some((i) => i.source === source && i.key === d.key)) return true;
            if (!a && (e.spent || e.produced))
              return [e.spent, e.produced].some((f) => Object.hasOwn(f ?? {}, d.key));
            if (!a) return !!e.decision;
            return [a.needs, a.consume, a.produce].some((f) => Object.hasOwn(f ?? {}, d.key));
          };
          var related = related2;
          const prior = index.get(source);
          if (!prior) continue;
          const response = e.response?.source === source ? e.response : void 0;
          const origin = events.get(source);
          const report2 = response && origin?.messages.find(
            (m, i) => m.to === e.actor && m.via === response.via && origin.at + (m.delay ?? 0) === response.delivered && (response.index === void 0 || response.index === i)
          );
          const changeIndices = prior.changes.flatMap((d, i) => related2(d) ? [i] : []);
          const keys = changeIndices.map((i) => prior.changes[i].key);
          if (!keys.length && !(via === "observation" && e.response?.source === source)) continue;
          const { id: id2, actor, status: status3 } = e;
          prior.uses.push({ id: id2, at: e.at, actor, status: status3, via, keys, changeIndices });
        }
      }
    }
    return index;
  }

  // src/knowledge/frame.ts
  function stateAt(series, at) {
    return series.map(({ points, ref: _, ...b }) => {
      let lo = 0, hi = points.length;
      while (lo < hi) {
        const mid = lo + hi >>> 1;
        if (points[mid].at <= at) lo = mid + 1;
        else hi = mid;
      }
      const point = points[lo - 1];
      return {
        ...b,
        ...point ? { value: point.value, from: point.at, source: point.source } : { unknown: true }
      };
    });
  }
  function projectState(e, rows2, at) {
    if (!rows2) return e;
    const state = stateAt(rows2, at);
    const profile2 = { ...e.profile };
    for (const item of state) profile2[item.field] = "value" in item ? item.value : "\u5F85\u5B9A";
    return { ...e, profile: profile2, state };
  }
  var pairKey = (a, b) => JSON.stringify(a < b ? [a, b] : [b, a]);
  var channelKey = (row2) => JSON.stringify([row2.from, row2.layer, row2.aspect]);
  function mismatch(row2, state) {
    if (row2.layer !== "\u5173\u7CFB") return;
    const { from, to, label: label4 } = row2;
    if (label4 === "\u6301\u6709" && to.startsWith("object:") && /^(character|faction):/.test(from)) {
      const held = state.get("\u6301\u6709/" + to.slice(7));
      if (held && held.value !== from.replace(/^character:/, "")) return held;
    }
    if (label4 === "\u4F4D\u4E8E" && from.startsWith("character:") && to.startsWith("location:")) {
      const site = state.get("\u4F4D\u7F6E/" + from.slice(10));
      if (site && site.value !== to.slice(9)) return site;
    }
  }
  function frame(map, at, mentions = true) {
    const nodes = new Map(map.nodes.filter((n) => n.at <= at).map((n) => [n.ref, n]));
    if (at !== map.through)
      for (const [ref, series] of map.timelines ?? []) {
        const n = nodes.get(ref);
        if (n) nodes.set(ref, projectState(n, series, at));
      }
    const state = /* @__PURE__ */ new Map();
    for (const entry of map.assignments ?? []) if (entry.at <= at) state.set(entry.fact, entry);
    const pairs2 = /* @__PURE__ */ new Map();
    for (const r of map.records) {
      if (r.at > at) break;
      if (!mentions && r.layer === "\u63D0\u53CA") continue;
      const key3 = pairKey(r.from, r.to);
      const pair = pairs2.get(key3) ?? {
        key: key3,
        from: r.from,
        to: r.to,
        history: [],
        states: /* @__PURE__ */ new Map(),
        hint: false,
        current: [],
        signature: ""
      };
      pairs2.set(key3, pair);
      const channel = channelKey(r);
      const last = pair.states.get(channel);
      let row2 = r;
      if (r.layer === "\u4FE1\u4EFB") {
        const same = last?.at === r.at;
        const base2 = same ? last.base : last?.score ?? 0;
        const sum = (r.delta ?? 0) + (same ? last.sum : 0);
        const score2 = Math.max(-100, Math.min(100, base2 + sum));
        row2 = { ...r, base: base2, sum, score: score2, label: "\u4FE1\u4EFB " + score2 };
      }
      pair.history.push(row2);
      if (r.ended || r.conflict) pair.states.delete(channel);
      else pair.states.set(channel, row2);
    }
    const edges = /* @__PURE__ */ new Map();
    for (const pair of pairs2.values()) {
      const active2 = [...pair.states.values()].filter((r) => r.layer !== "\u63D0\u53CA");
      if (!active2.length && pair.history.some((r) => r.layer !== "\u63D0\u53CA")) continue;
      pair.hint = !active2.length;
      pair.current = active2.length ? active2 : [pair.history.at(-1)];
      for (const [index, row2] of pair.current.entries()) {
        const verify2 = mismatch(row2, state);
        if (!verify2) continue;
        const marked = { ...row2, verify: verify2 };
        pair.history[pair.history.lastIndexOf(row2)] = marked;
        pair.states.set(channelKey(row2), marked);
        pair.current[index] = marked;
      }
      pair.signature = JSON.stringify(
        pair.current.map((r) => JSON.stringify([r.from, r.to, r.layer, r.aspect, r.label, r.membership, r.verify?.value])).sort()
      );
      edges.set(pair.key, pair);
    }
    return { nodes, edges, pairs: pairs2, state };
  }

  // src/project/state.ts
  var names2 = (b) => [b.field, ...b.aliases ?? []];
  var entity2 = (p, ref) => p.entities?.find((e) => e.kind + ":" + e.id === ref);
  var core = (e, field4) => templates[e.kind].core.includes(field4);
  function assignmentSubject(key3) {
    if (key3.startsWith("\u6301\u6709/")) return "object:" + key3.slice(3);
    if (key3.startsWith("\u4F4D\u7F6E/")) return "character:" + key3.slice(3);
  }
  function assignmentEndpoint(key3, value3) {
    if (typeof value3 !== "string" || !value3) return;
    if (key3.startsWith("\u6301\u6709/")) return value3.startsWith("faction:") ? value3 : "character:" + value3;
    if (key3.startsWith("\u4F4D\u7F6E/") && value3 !== "\u5728\u9014") return "location:" + value3;
  }
  function checkBindings(p) {
    if (!p.stateBindings?.length) return;
    const entries = new Map(p.entities?.map((e) => [e.kind + ":" + e.id, e]));
    const keys = /* @__PURE__ */ new Set();
    const attributes = /* @__PURE__ */ new Map();
    const used = /* @__PURE__ */ new Set();
    const labels3 = /* @__PURE__ */ new Map();
    for (const b of p.stateBindings) {
      const e = entries.get(b.ref);
      if (!e) throw Error("\u7F3A\u5C11\u7ED1\u5B9A\u5BF9\u8C61 " + b.ref + "\uFF0C\u8BF7\u6838\u5BF9\u6863\u6848\u6216\u5148 state.unbind \xB7 " + b.key);
      if (!Object.hasOwn(p.domains, b.key))
        throw Error("\u7F3A\u5C11\u503C\u57DF " + b.key + "\uFF0C\u7528 state.bind \u7684 values \u6216 domain.set \u5B9A\u4E49");
      if (keys.has(b.key)) throw Error("\u4E8B\u5B9E\u5DF2\u7ED1\u5B9A " + b.key + "\uFF0C\u8BF7\u5171\u7528\u539F\u5C5E\u6027\uFF0C\u52FF\u91CD\u590D\u767B\u8BB0");
      keys.add(b.key);
      const subject = assignmentSubject(b.key);
      if (subject && b.ref !== subject)
        throw Error("\u4F4D\u7F6E\u6216\u6301\u6709\u5FC5\u987B\u7ED1\u5B9A\u5BF9\u5E94\u4EBA\u7269\u6216\u7269\u54C1 \xB7 " + b.key);
      const values = p.domains[b.key];
      if (new Set(values).size !== values.length || values.includes(unknownField))
        throw Error(b.key + " \u7684\u503C\u57DF\u4E0D\u53EF\u91CD\u590D\uFF0C\u672A\u77E5\u65F6\u8BF7\u7701\u7565\u521D\u503C\uFF0C\u52FF\u5199\u5F85\u5B9A");
      if (values.some((v) => typeof v === "string" && (!v.trim() || v.trim() !== v || v.length > 800)))
        throw Error(b.key + " \u52A8\u6001\u6863\u6848\u503C\u987B\u4E3A 1\u2013800 \u5B57\uFF0C\u65E0\u9996\u5C3E\u7A7A\u683C\uFF0C\u8BF7\u6838\u5BF9\u503C\u57DF");
      if (core(e, b.field) && values.some((v) => typeof v !== "string"))
        throw Error(b.key + " \u662F\u6863\u6848\u6838\u5FC3\u5B57\u6BB5\uFF0C\u503C\u57DF\u8BF7\u4F7F\u7528\u6587\u5B57");
      if (b.ordered && (values.length < 2 || values.some((v) => typeof v !== typeof values[0])))
        throw Error(b.key + " \u6709\u5E8F\u503C\u57DF\u9700\u81F3\u5C11\u4E24\u4E2A\u540C\u7C7B\u578B\u7684\u503C\uFF0C\u6309\u4ECE\u4F4E\u5230\u9AD8\u6392\u5217");
      const id2 = JSON.stringify([e.kind, b.attribute]);
      const pair = JSON.stringify([b.ref, b.attribute]);
      if (used.has(pair)) throw Error(b.ref + " \u91CD\u590D\u7ED1\u5B9A " + b.attribute);
      used.add(pair);
      const spec = JSON.stringify([
        b.field,
        [...b.aliases ?? []].sort(),
        !!b.ordered,
        b.ordered ? values : void 0
      ]);
      if (attributes.has(id2) && attributes.get(id2) !== spec)
        throw Error("\u540C\u7C7B\u6863\u6848\u7684 " + b.attribute + " \u5B9A\u4E49\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u7EDF\u4E00\u5B57\u6BB5\u3001\u522B\u540D\u53CA\u6709\u5E8F\u503C\u57DF\uFF0C\u72EC\u7ACB\u4F53\u7CFB\u7528\u4E0D\u540C\u7F16\u53F7");
      attributes.set(id2, spec);
      const fields5 = names2(b);
      if (new Set(fields5).size !== fields5.length) throw Error("\u5B57\u6BB5\u4E0E\u522B\u540D\u4E0D\u80FD\u91CD\u590D \xB7 " + b.field);
      if (Object.keys(b.archived ?? {}).some((k) => !fields5.includes(k)))
        throw Error("\u65E7\u6863\u5B57\u6BB5\u4E0D\u5C5E\u4E8E\u7ED1\u5B9A \xB7 " + b.field);
      for (const field4 of fields5) {
        const label4 = JSON.stringify([e.kind, field4]);
        if (labels3.has(label4) && labels3.get(label4) !== b.attribute)
          throw Error("\u52A8\u6001\u5B57\u6BB5\u6216\u522B\u540D\u6B67\u4E49 \xB7 " + field4 + "\uFF0C\u8BF7\u4F7F\u7528\u5305\u542B\u4F53\u7CFB\u7684\u660E\u786E\u540D\u79F0");
        labels3.set(label4, b.attribute);
        if (field4 !== b.field && core(e, field4)) throw Error("\u6838\u5FC3\u5B57\u6BB5\u4E0D\u80FD\u4F5C\u522B\u540D\uFF0C\u8BF7\u7528 field \u6307\u5B9A " + field4);
        if (e.profile && Object.hasOwn(e.profile, field4) && !(core(e, field4) && e.profile[field4] === unknownField))
          throw Error(
            b.ref + "\u300C" + field4 + "\u300D\u5DF2\u7ED1\u5B9A " + b.key + "\uFF0C\u65B0\u53D8\u5316\u5199\u65B0\u4E8B\u4EF6\uFF0C\u6F0F\u8BB0\u624D\u7528 event.patch \u7684 sets \u6309\u952E\u8865\u539F\u884C\u52A8"
          );
      }
    }
  }
  function bindState(p, input, values) {
    const { ref, key: key3, attribute } = input;
    const e = entity2(p, ref);
    if (!e) throw Error("\u8BF7\u5148\u767B\u8BB0\u6863\u6848 " + ref);
    if (key3 === "__proto__") throw Error("\u5C5E\u6027\u540D\u65E0\u6548");
    if (values) {
      if (Object.hasOwn(p.domains, key3) && JSON.stringify(p.domains[key3]) !== JSON.stringify(values))
        throw Error("\u5DF2\u6709\u503C\u57DF " + key3 + "\uFF0C\u7528 refs \u8BFB\u53D6 domain:" + key3 + "\uFF0C\u786E\u8BA4\u6539\u52A8\u540E\u7528 domain.set");
      p.domains[key3] = values;
    }
    const rows2 = p.stateBindings ??= [];
    const template = rows2.find((b) => b.ref.startsWith(e.kind + ":") && b.attribute === attribute);
    if (template) {
      input = {
        ...input,
        aliases: input.aliases ?? template.aliases,
        ordered: input.ordered ?? template.ordered
      };
      if (!values && !Object.hasOwn(p.domains, key3) && template.ordered && Object.hasOwn(p.domains, template.key))
        p.domains[key3] = [...p.domains[template.key]];
    }
    const old = rows2.find((b) => b.ref === ref && b.attribute === attribute);
    if (old) {
      if (old.key === key3 && old.field === input.field && !!old.ordered === !!input.ordered && JSON.stringify(old.aliases ?? []) === JSON.stringify(input.aliases ?? []))
        return;
      throw Error(ref + " \u5DF2\u7ED1\u5B9A " + old.key + "\uFF0C\u66F4\u6362\u987B\u5148 state.unbind \u5E76\u6838\u5BF9\u65E7\u8D44\u6599");
    }
    const archived = {};
    for (const k of names2(input)) {
      if (!e.profile || !Object.hasOwn(e.profile, k)) continue;
      archived[k] = e.profile[k];
      if (core(e, k)) e.profile[k] = unknownField;
      else delete e.profile[k];
    }
    rows2.push({ ...input, ...Object.keys(archived).length && { archived } });
  }
  function unbindState(p, ref, key3) {
    const rows2 = p.stateBindings;
    const b = rows2?.find((b2) => b2.ref === ref && b2.key === key3);
    if (!rows2 || !b) throw Error("\u627E\u4E0D\u5230\u7ED1\u5B9A " + ref + " \xB7 " + key3);
    const e = entity2(p, ref);
    if (e && b.archived) {
      e.profile = { ...e.profile, ...b.archived };
      if (Object.keys(e.profile).length > fieldLimit) throw Error("\u8BF7\u5148\u6574\u7406\u65E7\u6863\uFF0C\u6062\u590D\u540E\u5B57\u6BB5\u8D85\u8FC7 " + fieldLimit);
    }
    rows2.splice(rows2.indexOf(b), 1);
    if (!rows2.length) delete p.stateBindings;
  }
  function stateSeries(view2) {
    const groups = /* @__PURE__ */ new Map();
    if (!view2.project.stateBindings?.length) return groups;
    const keys = /* @__PURE__ */ new Map();
    for (const { archived: _, ...b } of view2.project.stateBindings) {
      const row2 = { ...b, points: [] };
      const group2 = groups.get(b.ref) ?? [];
      group2.push(row2);
      groups.set(b.ref, group2);
      keys.set(b.key, row2);
    }
    for (const e of view2.events) {
      if (e.at > view2.through) break;
      for (const [key3, value3] of Object.entries(e.sets)) {
        const points = keys.get(key3)?.points;
        if (points && points.at(-1)?.value !== value3) points.push({ at: e.at, source: e.id, value: value3 });
      }
    }
    return groups;
  }
  function stateReader(view2, at = view2.through) {
    const groups = stateSeries(view2);
    return (e) => projectState(e, groups.get(e.kind + ":" + e.id), at);
  }

  // src/project/film.ts
  function duration(value3) {
    return Math.round(value3 * 1e6) / 1e6;
  }
  function shotRanges(rows2, fps) {
    let cursor2 = 0;
    return rows2.map((row2) => {
      const start2 = cursor2;
      cursor2 += row2.seconds ?? 0;
      const frames = fps && Math.round(cursor2 * fps) > Math.round(start2 * fps) && Math.abs(start2 * fps - Math.round(start2 * fps)) < 1e-6 && Math.abs(cursor2 * fps - Math.round(cursor2 * fps)) < 1e-6;
      return {
        start: duration(start2),
        end: duration(cursor2),
        ...frames && { from: Math.round(start2 * fps), to: Math.round(cursor2 * fps) }
      };
    });
  }
  function lineLabel(person) {
    return person.speaker + (person.cue ? "\uFF08" + person.cue + "\uFF09" : "");
  }
  function filmMarkdown(rows2, fps, plain = false) {
    const speaker2 = (person) => plain ? lineLabel(person) : "**" + lineLabel(person) + "**";
    const ranges = shotRanges(rows2, fps);
    return rows2.map(({ text: text3, caption, part, shot: shot2, seconds }, i) => {
      switch (part?.type) {
        case "heading":
          return (plain ? "" : "## ") + [part.scene, part.setting, text3, part.time].join("\u3000") + "\n\n" + (part.cast.length ? "\u51FA\u573A\u3000" + part.cast.join("\u3001") : "\u7A7A\u955C") + (part.silent ? "\u3000\xB7\u3000\u65E0\u5BF9\u767D" : "");
        case "dialogue":
          return speaker2(part) + "\u3000" + text3;
        case "sound":
          return "\u58F0\u97F3\u3000" + text3;
        case "end":
          return "\u6536\u5C3E\u3000" + text3;
        case "action":
          return text3;
      }
      const { start: start2, end, from, to } = ranges[i];
      const frames = from === void 0 ? "" : " \xB7 F" + from + "\u2013" + (to - 1);
      return [
        (plain ? "" : "### ") + (shot2?.id ?? "\u955C\u5934 " + (i + 1)) + " \xB7 " + start2 + "\u2013" + end + " \u79D2 \xB7 " + seconds + " \u79D2" + frames,
        shot2 && shot2.framing + "\u3000" + shot2.camera,
        shot2 && "\u8C03\u5EA6\u3000" + shot2.blocking,
        text3,
        ...shot2?.dialogue?.map((d) => speaker2(d) + "\u3000" + d.line) ?? [],
        caption && "\u58F0\u97F3\u3000" + caption,
        shot2?.poses?.map((p) => "F" + (p.frame + (from ?? 0)) + " " + p.pose).join("\u3000"),
        shot2 && "\u8854\u63A5\u3000" + shot2.cut
      ].filter(Boolean).join("\n\n");
    }).join("\n\n");
  }

  // src/project/delivery.ts
  function placeholder(text3) {
    return !!text3 && /^(?:略|同上|待(?:写|填写?|补(?:充|全)?|定|完善)|占位(?:符)?|此处省略|TODO|TBD|[.。…]+)[。.!！?？\s]*$/iu.test(
      text3.trim()
    );
  }
  function summaryOnly(text3) {
    if (/^(?:[\p{L}·]{0,8})?(?:权衡再三|思来想去|犹豫再三)[，, ]*(?:终于|最终)?(?:做出|作出|下定)(?:了)?(?:决定|决心)[。！.!]?$/u.test(
      text3.trim()
    ))
      return true;
    const phrases = text3.split(/[，。；、,;！!？?\n]+/u).map((s) => s.trim()).filter(Boolean);
    return phrases.length > 0 && phrases.every(
      (s) => /^(?:[\p{L}·]{0,8}(?:觉得|感到|很|十分|非常|有些|显得|内心|心里|心中)|他|她|我|两人|众人)?(?:很|十分|非常|有些)?(?:紧张|难过|悲伤|愤怒|害怕|高兴|激动|焦虑|不安|犹豫|矛盾|伤心|开心|恐惧)[.]*$/u.test(
        s
      )
    );
  }
  function aligned(seconds, fps) {
    const frames = seconds * fps;
    return Math.round(frames) > 0 && Math.abs(frames - Math.round(frames)) < 1e-6;
  }
  function sceneGaps(work2, u, target = {}) {
    if (!u.result) return ["\u5F85\u5199"];
    const rows2 = u.result.blocks ?? [];
    const spec = u.spec;
    const issues = /* @__PURE__ */ new Set();
    const add2 = (reason) => {
      if (issues.size < 8) issues.add(reason);
    };
    if (work2.module === "storyboard" && spec?.seconds) {
      const seconds = rows2.reduce((n, b) => n + (b.seconds ?? 0), 0);
      if (Math.abs(seconds - spec.seconds) > 1e-6)
        add2("\u672C\u573A " + duration(seconds) + " \u79D2\uFF0C\u8981\u6C42 " + spec.seconds + " \u79D2");
    }
    if (u.result.draft) add2("\u9636\u6BB5\u7A3F\uFF0C\u5F85\u6B63\u5F0F\u6838\u5BF9");
    if (rows2.some((r) => placeholder(r.text) || placeholder(r.caption))) add2("\u6B63\u6587\u6216\u58F0\u97F3\u4ECD\u6709\u5360\u4F4D\u5185\u5BB9");
    const cues2 = spec?.cues ?? [];
    const seen2 = new Set(rows2.flatMap((b) => b.covers ?? []));
    const order2 = [...seen2];
    if (order2.some((n, i) => i > 0 && n < order2[i - 1])) add2("\u6307\u5B9A\u52A8\u4F5C\u9996\u6B21\u51FA\u73B0\u7684\u987A\u5E8F\u4E0E\u8981\u6C42\u4E0D\u7B26");
    for (const index of seen2) if (!cues2[index]) add2("\u52A8\u4F5C\u5E8F\u53F7\u8D85\u51FA\u672C\u573A\u8981\u6C42");
    if (cues2.some(placeholder)) add2("\u52A8\u4F5C\u8981\u6C42\u4ECD\u6709\u5360\u4F4D\u5185\u5BB9");
    const missing = cues2.flatMap((_, i) => seen2.has(i) ? [] : [i + 1]);
    if (missing.length) add2("\u672A\u8986\u76D6\u7B2C " + missing.join("\u3001") + " \u9879\u6307\u5B9A\u52A8\u4F5C");
    let spoken = false;
    if (work2.module === "screenplay") {
      const head = rows2[0]?.part;
      if (head?.type !== "heading" || rows2.at(-1)?.part?.type !== "end") add2("\u7F3A\u5C11\u573A\u5934\u6216\u6536\u5C3E");
      const cast = new Set(head?.type === "heading" ? head.cast : []);
      if (head?.type === "heading" && (placeholder(head.time) || head.cast.some(placeholder)))
        add2("\u573A\u5934\u4ECD\u6709\u5360\u4F4D\u5185\u5BB9");
      if (!rows2.some((b) => b.part?.type === "action" && !placeholder(b.text) && !summaryOnly(b.text)))
        add2("\u7F3A\u5C11\u53EF\u8868\u6F14\u7684\u52A8\u4F5C\uFF0C\u8BF7\u5199\u51FA\u4EBA\u7269\u6216\u753B\u9762\u7684\u5177\u4F53\u53D8\u5316");
      for (const { part } of rows2) {
        if (part?.type !== "dialogue") continue;
        spoken = true;
        if (!cast.has(part.speaker)) add2("\u8BF4\u8BDD\u4EBA\u672A\u5217\u5165\u51FA\u573A\u4EBA\u7269\uFF08\u542B\u753B\u5916\u97F3\uFF09");
        if (placeholder(part.cue)) add2("\u8868\u6F14\u63D0\u793A\u4ECD\u6709\u5360\u4F4D\u5185\u5BB9");
      }
      if (head?.type === "heading" && head.silent === spoken)
        add2(spoken ? "\u6807\u4E3A\u65E0\u5BF9\u767D\u5374\u6709\u53F0\u8BCD" : "\u7F3A\u5C11\u53F0\u8BCD\uFF0C\u65E0\u5BF9\u767D\u573A\u8BF7\u660E\u786E\u6807\u6CE8");
    }
    if (work2.module === "storyboard") {
      const fps = spec?.fps ?? target.fps;
      if (target.fps && spec?.fps !== target.fps) add2("\u8BF7\u5728\u672C\u573A\u7F16\u6392\u4E2D\u6CE8\u660E\u4EA4\u4ED8\u5E27\u7387 " + target.fps + " fps");
      for (const [i, b] of rows2.entries()) {
        const shot2 = b.shot;
        const label4 = "\u7B2C " + (i + 1) + " \u955C";
        const time4 = b.seconds ?? 0;
        if (!shot2)
          add2(work2.moduleVersion === "1" ? "\u65E7\u7248\u955C\u5934\uFF0C\u9700\u53E6\u5EFA\u65B0\u7248\u5206\u955C\u6838\u5BF9" : "\u7F3A\u5C11\u955C\u53F7\u3001\u666F\u522B\u3001\u673A\u4F4D\u3001\u8C03\u5EA6\u6216\u8854\u63A5");
        if (!b.caption) add2(label4 + "\u7F3A\u5C11\u58F0\u97F3\uFF0C\u9759\u97F3\u4E5F\u8BF7\u6CE8\u660E");
        if (!time4 || fps && !aligned(time4, fps)) add2(label4 + "\u65F6\u957F\u987B\u843D\u5728\u6574\u5E27\u4E0A");
        if (summaryOnly(b.text)) add2(label4 + "\u8BF7\u628A\u5FC3\u7406\u6982\u62EC\u6539\u6210\u955C\u5185\u52A8\u4F5C");
        if (!shot2) continue;
        if ([shot2.framing, shot2.camera, shot2.blocking, shot2.cut].some(placeholder)) add2(label4 + "\u4ECD\u6709\u5360\u4F4D\u5185\u5BB9");
        if (shot2.dialogue?.length) spoken = true;
        if (shot2.dialogue?.some((d) => [d.speaker, d.line, d.cue].some(placeholder)))
          add2(label4 + "\u5BF9\u767D\u4ECD\u6709\u5360\u4F4D\u5185\u5BB9");
        const poses = shot2.poses ?? [];
        if ((spec?.keyPoses || target.keyPoses) && (poses[0]?.frame !== 0 || time4 * (fps ?? 1) > 1 && poses.length < 2))
          add2(label4 + "\u9700\u4ECE\u7B2C 0 \u5E27\u8D77\u6807\u51FA\u5173\u952E\u59FF\u52BF\u4E0E\u53D8\u5316");
        if (poses.length && !spec?.fps) add2("\u5173\u952E\u59FF\u52BF\u9700\u5728\u672C\u573A\u6CE8\u660E\u5E27\u7387");
        if (poses.some(
          ({ frame: frame2, pose }, j) => placeholder(pose) || fps && frame2 >= Math.round(time4 * fps) || j > 0 && frame2 <= poses[j - 1].frame
        ))
          add2(label4 + "\u5173\u952E\u59FF\u52BF\u987B\u6309\u955C\u5185\u5E27\u9012\u589E\u4E14\u4E0D\u8D8A\u754C");
      }
    } else if (spec?.seconds || spec?.fps || spec?.keyPoses) {
      add2("\u9010\u955C\u8BA1\u65F6\u4E0E\u5173\u952E\u59FF\u52BF\u8BF7\u7F16\u6392\u5230\u5206\u955C\u4F5C\u54C1");
    }
    for (const speech of [spec?.speech, target.speech]) {
      if (speech === "silent" && spoken) add2("\u8981\u6C42\u65E0\u5BF9\u767D\uFF0C\u5B9E\u9645\u6709\u53F0\u8BCD");
      if (speech === "dialogue" && !spoken) add2("\u8981\u6C42\u6709\u5BF9\u767D\uFF0C\u5B9E\u9645\u6CA1\u6709\u53F0\u8BCD");
    }
    return [...issues];
  }
  function assessDelivery(work2, target = {}, external = []) {
    const issues = [];
    const byUnit = /* @__PURE__ */ new Map();
    const scope = target.units && new Set(target.units);
    const selected = (u) => !scope || scope.has(u.id);
    const units = work2.units.filter(selected);
    function gap(reason, unit2) {
      if (issues.length < 12) issues.push({ unit: unit2, reason });
      if (unit2) {
        const list4 = byUnit.get(unit2) ?? [];
        if (list4.length < 8 && !list4.includes(reason)) list4.push(reason);
        byUnit.set(unit2, list4);
      }
    }
    if (!units.length) gap("\u7F3A\u5C11\u7F16\u6392\u573A\u6B21");
    for (const issue of external)
      if (!issue.unit || !scope || scope.has(issue.unit)) gap(issue.reason, issue.unit);
    if (scope && units.length !== scope.size) gap("\u6307\u5B9A\u573A\u6B21\u672A\u5168\u90E8\u7F16\u6392");
    if (target.module && work2.module !== target.module) gap("\u4F5C\u54C1\u5A92\u4ECB\u4E0E\u8981\u6C42\u4E0D\u7B26");
    if (target.count && target.count !== units.length)
      gap("\u5DF2\u7F16\u6392 " + units.length + " \u573A\uFF0C\u8981\u6C42 " + target.count + " \u573A");
    const numbers = /* @__PURE__ */ new Map();
    let seconds = 0;
    for (const u of work2.units) {
      const included = selected(u);
      if (included) for (const reason of sceneGaps(work2, u, target)) gap(reason, u.id);
      for (const row2 of u.result?.blocks ?? []) {
        if (included) seconds += row2.seconds ?? 0;
        const number = row2.part?.type === "heading" ? row2.part.scene : row2.shot?.id;
        if (!number) continue;
        const earlier = numbers.get(number);
        if (earlier) {
          const reason = (row2.shot ? "\u955C\u53F7" : "\u573A\u53F7") + "\u91CD\u590D " + number;
          if (included) gap(reason, u.id);
          if (!scope || scope.has(earlier)) gap(reason, earlier);
        } else numbers.set(number, u.id);
      }
    }
    if (work2.module !== "storyboard" && (target.seconds || target.fps || target.keyPoses))
      gap("\u8BA1\u65F6\u8981\u6C42\u53EA\u9002\u7528\u4E8E\u5206\u955C");
    if (target.seconds && Math.abs(seconds - target.seconds) > 1e-6) {
      const reason = "\u5408\u8BA1 " + duration(seconds) + " \u79D2\uFF0C\u8981\u6C42 " + target.seconds + " \u79D2";
      issues.splice(Math.min(1, issues.length), 0, { reason });
      if (issues.length > 12) issues.pop();
    }
    const written = units.filter((u) => u.result).length;
    const draftReady = written > 0 && (!scope || written === scope.size) && (!target.count || target.count === units.length && written === target.count) && (!target.module || work2.module === target.module);
    const remaining = units.filter((u) => byUnit.has(u.id));
    return {
      total: units.length,
      written,
      ready: units.length - remaining.length,
      seconds: duration(seconds),
      remaining,
      byUnit,
      issues,
      draftReady,
      complete: !issues.length
    };
  }

  // src/project/history.ts
  var stepsOf = (b) => b.history?.kind === "scene" ? b.history.steps ?? [] : [];
  function sceneParticipants(b, event) {
    const roles = [...b.cast ?? []];
    const seen2 = new Set(roles.map((r) => r.ref));
    for (const step of stepsOf(b)) {
      if (event && stepSource(b, step) !== "event:" + event) continue;
      for (const link of step.links ?? []) {
        if (!seen2.has(link.ref)) roles.push(link);
        seen2.add(link.ref);
      }
    }
    if (b.history?.kind === "scene" && (!event || b.sources.length === 1)) {
      for (const id2 of b.history.present ?? []) {
        const ref = "character:" + id2;
        if (!seen2.has(ref)) roles.push({ ref, role: "\u5728\u573A" });
      }
    }
    return roles;
  }
  var cues = { action: "\u52A8\u4F5C", dialogue: "\u5BF9\u767D", sound: "\u58F0\u97F3", environment: "\u73AF\u5883" };
  function storyText(b, label4) {
    const h = b.history;
    if (!h) return b.story ?? b.choice;
    if (h.kind === "note") return h.text ?? "";
    const steps = stepsOf(b).map((s) => {
      const actor = s.actor && (label4?.("character:" + s.actor) ?? s.actor);
      return (actor ? actor + " \xB7 " : "") + cues[s.kind] + "\u3000" + s.text;
    });
    return [h.heading, h.start, ...steps, h.end].filter(Boolean).join("\n");
  }
  var pickKey = (p) => JSON.stringify([p.beat, p.step, p.facet]);
  var stepSource = (b, s) => s.source ?? (b.sources.length === 1 ? b.sources[0] : void 0);
  function unique2(ids, label4) {
    if (new Set(ids).size !== ids.length) throw Error(label4 + " \u7F16\u53F7\u91CD\u590D");
  }
  function checkHistory(p, requireRef) {
    const beats = new Map(p.beats?.map((b) => [b.id, b]));
    const order2 = /* @__PURE__ */ new Set();
    const bindingOwners = new Map(p.stateBindings?.map((b) => [b.key, b.ref]));
    for (const b of beats.values()) {
      const h = b.history;
      if (!h) continue;
      if (h.act && h.order !== void 0) {
        const pos = JSON.stringify([h.act, h.order]);
        if (order2.has(pos)) throw Error("\u540C\u5E55 order \u91CD\u590D \xB7 " + b.id);
        order2.add(pos);
      }
      if (h.kind === "note") continue;
      const present = h.present ?? [];
      unique2(present, b.id + " \u5728\u573A\u8005");
      for (const person2 of present) requireRef("character:" + person2);
      const person = (id2, step) => {
        requireRef("character:" + id2);
        if (h.present && !present.includes(id2))
          throw Error(b.id + " / " + step + " \xB7 \u4EBA\u7269\u672A\u5728 present \u767B\u8BB0 " + id2);
      };
      const steps = stepsOf(b);
      unique2(
        steps.map((s) => s.id),
        b.id + " \u6B65\u9AA4"
      );
      for (const s of steps) {
        const label4 = b.id + " / " + s.id;
        if (s.actor) person(s.actor, s.id);
        if (s.links) {
          unique2(
            s.links.map((l) => l.ref),
            label4 + " \u5173\u8054\u5B9E\u4F53"
          );
          for (const link of s.links) {
            requireRef(link.ref);
            for (const key3 of link.keys ?? []) {
              if (!Object.hasOwn(p.domains, key3)) throw Error(label4 + " \xB7 \u8BF7\u5148\u5B9A\u4E49\u4E8B\u5B9E " + key3);
              const owner = bindingOwners.get(key3);
              if (owner && owner !== link.ref && !p.domains[key3].some((v) => assignmentEndpoint(key3, v) === link.ref))
                throw Error(label4 + " \xB7 " + key3 + " \u7ED1\u5B9A\u7684\u662F " + owner + "\uFF0C\u8BF7\u6838\u5BF9 links.ref");
            }
          }
        }
        if (s.source && !b.sources.includes(s.source)) throw Error(label4 + " \xB7 \u6B65\u9AA4\u6765\u6E90\u987B\u5C5E\u4E8E\u672C\u8282\u70B9 sources");
        unique2(
          (s.facets ?? []).map((f) => f.id),
          label4 + " \u7247\u6BB5"
        );
        for (const f of s.facets ?? []) {
          if (f.viewer) person(f.viewer, s.id);
          if (f.verbatim && (s.kind !== "dialogue" || f.text !== s.text))
            throw Error(label4 + " \xB7 \u9010\u5B57\u7247\u6BB5\u987B\u4F7F\u7528\u6574\u53E5\u53F0\u8BCD\u539F\u8BDD");
          if (f.spokenBy) {
            if (!s.actor || !f.viewer || f.via !== "hearing" || !f.verbatim)
              throw Error(label4 + ' \xB7 spokenBy \u4EC5\u7528\u4E8E\u6709 actor \u7684\u5BF9\u767D\uFF0C\u7247\u6BB5\u987B\u7ED9 viewer\u3001via:"hearing" \u548C verbatim:true');
            if (f.spokenBy === "pov" !== (s.actor === f.viewer))
              throw Error(label4 + " \xB7 spokenBy \u4E0E\u53D1\u8BDD\u8005\u4E0D\u7B26\u3002\u672C\u4EBA\u8BF4\u7528 pov\uFF0C\u522B\u4EBA\u8BF4\u7528 other\uFF0C\u672A\u6388\u6743\u533A\u5206\u65F6\u7701\u7565");
          }
        }
      }
    }
    for (const w of p.works ?? [])
      for (const u of w.units) {
        if (u.pov && u.view) throw Error("\u4EBA\u7269\u89C6\u89D2 pov \u548C\u53D9\u8FF0\u8303\u56F4 view \u53EA\u80FD\u9009\u4E00\u4E2A");
        if (u.tellingAt !== void 0 && (!u.pov || u.at === void 0 || u.tellingAt < u.at))
          throw Error("\u56DE\u5FC6\u9700\u6307\u5B9A pov\u3001\u5F53\u65F6\u7684 at \u4E0E\u4E0D\u65E9\u4E8E\u5F53\u65F6\u7684 tellingAt");
        if (u.picks) unique2(u.picks.map(pickKey), "\u53D6\u6750");
        for (const item of u.picks ?? []) {
          if (!u.beats.includes(item.beat)) throw Error("\u53D6\u6750\u987B\u5C5E\u4E8E\u672C\u573A\u8282\u70B9 " + item.beat);
          const beat2 = beats.get(item.beat);
          const step = beat2 && stepsOf(beat2).find((s) => s.id === item.step);
          if (!step?.facets?.some((f) => f.id === item.facet))
            throw Error("\u627E\u4E0D\u5230\u53D6\u6750\u6B65\u9AA4\u6216\u7247\u6BB5 " + [item.beat, item.step, item.facet].join(" / "));
        }
      }
  }
  function historyGaps(b, index) {
    const h = b.history;
    if (!h) return ["\u65E7\u8282\u70B9\u5C1A\u65E0\u73B0\u573A\u6B63\u6587"];
    const gaps = [];
    const add2 = (s) => {
      if (gaps.length < 10) gaps.push(s);
    };
    const missing = (s) => !s || placeholder(s);
    for (const source of b.sources) {
      const id2 = sourceId(source);
      if (!index.events.has(id2)) add2("\u6765\u6E90\u5F85\u51B3\u6216\u672A\u88C1\u51B3 " + source);
    }
    if (h.kind === "note") {
      if (missing(h.text)) add2("\u7B80\u8BB0\u7F3A\u5C11\u7ECF\u8FC7");
      return gaps;
    }
    if (!h.act) add2("\u7F3A\u5C11\u5E55\u6807\u8BC6 act");
    if (missing(h.heading)) add2("\u7F3A\u5C11\u573A\u5934 heading");
    if (!h.present) add2("\u7F3A\u5C11\u5728\u573A\u8005 present\uFF0C\u7A7A\u666F\u53EF\u586B []");
    if (missing(h.start)) add2("\u7F3A\u5C11\u521D\u6001 start");
    const steps = stepsOf(b);
    const spoken = steps.some((s) => s.kind === "dialogue");
    if (h.silent === void 0 || h.silent === spoken) add2("\u8BF7\u6838\u5BF9\u53F0\u8BCD\u4E0E\u65E0\u5BF9\u767D\u58F0\u660E silent");
    if (missing(h.end)) add2("\u7F3A\u5C11\u6536\u573A end");
    if (!steps.some((s) => s.kind !== "dialogue" && !placeholder(s.text) && !summaryOnly(s.text)))
      add2("\u7F3A\u5C11\u53EF\u89C2\u5BDF\u7684\u52A8\u4F5C\u3001\u58F0\u54CD\u6216\u73AF\u5883\u6B65\u9AA4");
    let previous = -1;
    for (const step of steps) {
      const problem = (reason) => add2("\u6B65\u9AA4 " + step.id + " \xB7 " + reason);
      if (missing(step.text)) problem("\u4E0D\u80FD\u4F7F\u7528\u5360\u4F4D\u5185\u5BB9");
      if ((step.kind === "action" || step.kind === "dialogue") && !step.actor)
        problem(step.kind === "dialogue" ? "\u8BF7\u6307\u5B9A\u8BF4\u8BDD\u8005 actor" : "\u8BF7\u6307\u5B9A\u884C\u52A8\u8005 actor");
      const ref = stepSource(b, step);
      if (!ref) {
        problem("\u591A\u6765\u6E90\u8BF7\u6307\u5B9A source");
        continue;
      }
      const event = index.events.get(sourceId(ref));
      if (!event) continue;
      if (event.at < previous) problem("\u6B65\u9AA4\u6B21\u5E8F\u65E9\u4E8E\u4E0A\u4E00\u6765\u6E90\uFF0C\u8BF7\u6309\u5B9E\u9645\u65F6\u523B\u6392\u5217");
      previous = event.at;
      if (step.outcome && event.status !== step.outcome)
        problem("\u8981\u6C42 " + step.outcome + "\uFF0C\u5B9E\u9645\u7ED3\u679C " + event.status);
      for (const change of step.changes ?? []) {
        const actual = index.evidence.get(event.id)?.changes.find((d) => d.kind === "fact" && d.key === change.key);
        if (!actual || actual.after !== change.to || change.from !== void 0 && actual.before !== change.from) {
          problem(
            "\u672A\u53D1\u751F\u6307\u5B9A\u53D8\u5316 " + change.key + " \u2192 " + change.to + (change.from === void 0 ? "" : "\uFF08\u539F\u503C\u5E94\u4E3A" + change.from + "\uFF09") + " \xB7 " + ref + " T" + event.at + (actual ? " \u5B9E\u9645 " + (actual.before ?? "\u672A\u77E5") + " \u2192 " + actual.after : " \u672C\u4E8B\u4EF6\u6CA1\u6709\u8BE5\u53D8\u5316") + "\uFF0C\u6838\u5BF9\u6765\u6E90\u6548\u679C\u6216\u4FEE\u8BA2\u6B65\u9AA4\u58F0\u660E"
          );
        }
      }
      for (const fact of step.facts ?? []) {
        const actual = index.factAt(fact.key, event.at);
        if (actual !== fact.equals)
          problem(
            "\u8BE5\u65F6\u523B\u7684\u7ED3\u679C\u4E0D\u7B26 " + fact.key + " \xB7 T" + event.at + " \u9884\u671F " + fact.equals + " \u5B9E\u9645 " + (actual ?? "\u672A\u77E5") + "\uFF0C\u6838\u5BF9\u751F\u6548\u65F6\u523B\u548C\u4E8B\u5B9E\u6765\u6E90"
          );
      }
    }
    return gaps;
  }
  function selectedFacets(u, beats, index, at) {
    const hasHistory = beats.some((b) => b.history);
    if (hasHistory && !u.pov && !u.view) throw Error("\u8BF7\u6307\u5B9A\u4EBA\u7269\u89C6\u89D2 pov \u6216\u660E\u786E\u7684\u53D9\u8FF0\u8303\u56F4 view");
    if (beats.some((b) => b.history?.kind === "scene") && !u.picks?.length && !u.reports?.length)
      throw Error("\u4F7F\u7528\u73B0\u573A\u987B\u9009\u53D6\u5141\u8BB8\u7684\u7247\u6BB5 picks \u6216\u5DF2\u9001\u8FBE\u6D88\u606F reports\uFF0C\u4E0D\u80FD\u53EA\u5199 show");
    for (const b of beats) {
      if (!b.history) continue;
      if (b.history.stage === "draft") throw Error("\u9636\u6BB5\u7A3F\u4E0D\u53EF\u53D6\u6750 " + b.id);
      const issue = historyGaps(b, index)[0];
      if (issue) throw Error("\u5386\u53F2\u5F85\u6838\u5BF9 " + b.id + " \xB7 " + issue);
    }
    return (u.picks ?? []).map((pick3) => {
      const beat2 = index.beats.get(pick3.beat);
      const step = stepsOf(beat2).find((s) => s.id === pick3.step);
      const facet = step.facets.find((f) => f.id === pick3.facet);
      const source = stepSource(beat2, step);
      const when = index.events.get(sourceId(source)).at;
      if (when > at || !(u.pov ? facet.viewer === u.pov : !!u.view && (u.view === "global" || facet.scope === u.view)))
        throw Error("\u7247\u6BB5\u4E0D\u5C5E\u4E8E\u672C\u573A\u89C6\u89D2\u6216\u65F6\u523B " + pick3.facet);
      return { source, at: when, facet };
    });
  }

  // src/project/publication.ts
  function draftPages(works) {
    return works?.find((w) => w.id === "main")?.units.flatMap((u) => u.result?.draft ? u.result.pages ?? [] : []) ?? [];
  }
  function publishedPages(p) {
    const hidden = new Set(draftPages(p.works));
    return hidden.size ? p.passages.filter((t) => !hidden.has(t.id)) : p.passages;
  }
  function checkManuscriptOrder(p) {
    const units = p.works?.find((w) => w.id === "main")?.units;
    if (!units?.length) return;
    const positions = new Map(p.passages.map((page, i) => [page.id, i]));
    let last = -1;
    for (const u of units) {
      for (const [row2, id2] of (u.result?.pages ?? []).entries()) {
        const pos = positions.get(id2);
        if (pos === void 0 || pos <= last || row2 > 0 && pos !== last + 1)
          throw Error("\u4E3B\u624B\u7A3F\u6BB5\u5E8F\u987B\u4E0E\u7F16\u6392\u4E00\u81F4\u4E14\u6BCF\u573A\u8FDE\u7EED\uFF0C\u8BF7\u7528 work.order \u8C03\u6574 \xB7 " + u.id + " / " + id2);
        last = pos;
      }
    }
  }
  function keepDraft(unit2, change) {
    return !!change.draft || !!unit2.result?.draft && !!(change.append || change.replaceShot);
  }

  // src/project/chapters.ts
  var titleOf = (p) => p.chapter || "\u6B63\u6587";
  var size = (p) => Array.from(p.text.trim()).length;
  var continuationTitle = (pages) => pages.length ? titleOf(pages.at(-1)) : "\u7B2C\u4E00\u7AE0";
  function countChapters(view2, after) {
    const clock = after === void 0 ? void 0 : passageTimes(view2);
    let previous;
    let count2 = 0;
    for (const page of publishedPages(view2.project)) {
      const title2 = titleOf(page);
      if (title2 !== previous && (after === void 0 || (clock.get(page.id) ?? -1) > after)) count2++;
      previous = title2;
    }
    return count2;
  }
  function countScenes(view2, after, workId = "main") {
    if (workId !== "main") {
      const work2 = view2.project.works?.find((w) => w.id === workId);
      if (!work2?.prose) return 0;
      const at = new Map(view2.events.map((e) => [e.id, e.at]));
      const times2 = new Map(
        view2.project.beats?.map((b) => [b.id, Math.max(...b.sources.map((s) => at.get(sourceId(s)) ?? -1))])
      );
      return work2.units.filter((u) => {
        if (!u.result?.blocks?.length || u.result.draft) return false;
        const time4 = u.tellingAt ?? u.at ?? Math.max(...u.beats.map((b) => times2.get(b) ?? -1));
        return time4 > after && time4 <= view2.through;
      }).length;
    }
    const times = passageTimes(view2);
    const scripted = new Map(
      view2.project.works?.find((w) => w.id === "main")?.units.flatMap((u) => (u.result?.pages ?? []).map((id2) => [id2, u.id]))
    );
    const offstage = new Set(view2.events.filter((e) => e.fragment?.offstage).map((e) => e.id));
    const scenes = /* @__PURE__ */ new Set();
    for (const p of publishedPages(view2.project)) {
      if (!p.text.trim() || (times.get(p.id) ?? -1) <= after) continue;
      const unit2 = scripted.get(p.id);
      if (unit2) scenes.add("unit:" + unit2);
      else if (!offstage.has(p.event)) scenes.add("event:" + p.event);
    }
    return scenes.size;
  }
  function passageTimes(view2) {
    const events = new Map(view2.events.map((e) => [e.id, e]));
    const times = /* @__PURE__ */ new Map();
    for (const t of view2.project.passages) {
      const e = events.get(t.event);
      if (e && e.status === (t.outcome ?? "success")) times.set(t.id, e.at);
    }
    for (const u of view2.project.works?.find((w) => w.id === "main")?.units ?? [])
      if (u.at !== void 0) {
        for (const id2 of u.result?.pages ?? [])
          if (times.has(id2)) times.set(id2, Math.max(times.get(id2), u.tellingAt ?? u.at));
      }
    return times;
  }
  function lastChapter(pages) {
    if (!pages.length) return;
    const title2 = continuationTitle(pages);
    let start2 = pages.length, characters2 = 0;
    while (start2 && titleOf(pages[start2 - 1]) === title2) characters2 += size(pages[--start2]);
    return { title: title2, characters: characters2, paragraphs: pages.length - start2 };
  }
  function chaptersOf(pages) {
    const chapters = [];
    pages.forEach((p, start2) => {
      const title2 = titleOf(p);
      if (chapters.at(-1)?.title !== title2) chapters.push({ title: title2, start: start2, items: [], characters: 0 });
      const chapter = chapters.at(-1);
      chapter.items.push(p);
      chapter.characters += size(p);
    });
    return chapters;
  }

  // src/project/threads.ts
  function threadNames(project2) {
    const declarations = (project2.entities ?? []).filter((e) => e.kind === "thread");
    const ids = new Set(declarations.map((e) => e.id));
    const aliases = /* @__PURE__ */ new Map();
    for (const t of declarations) {
      for (const name6 of [t.name, ...t.aliases ?? []]) {
        if (ids.has(name6)) continue;
        aliases.set(name6, aliases.has(name6) && aliases.get(name6) !== t.id ? null : t.id);
      }
    }
    const resolve2 = (track) => track ? ids.has(track) ? track : aliases.get(track) ?? void 0 : void 0;
    return { resolve: resolve2, declarations };
  }
  function storyTracks(v) {
    const prose = new Set(v.project.passages.map((p) => p.event));
    const { resolve: resolve2, declarations } = threadNames(v.project);
    const beats = beatsBySource(v.project);
    const linked = (e) => {
      const items = beats.get(e.id);
      if (items) return [...new Set(items.flatMap((b) => b.threads).filter((t) => t !== "\u6B63\u6587"))];
      const legacy = resolve2(e.fragment?.track);
      return legacy ? [legacy] : [];
    };
    const legacyLane = (e) => {
      const raw = e.fragment?.track;
      if (prose.has(e.id) && !e.fragment?.offstage) return "\u6B63\u6587";
      const match2 = resolve2(raw);
      if (match2) return match2;
      if (raw === "\u6697\u7EBF" && e.actor) return "\u6697\u7EBF \xB7 " + e.actor;
      return raw || "\u573A\u5916";
    };
    const lanes = (e) => {
      const items = beats.get(e.id);
      return items ? [...new Set(items.flatMap((b) => b.threads))] : [legacyLane(e)];
    };
    const lane = (e) => lanes(e)[0];
    const hidden = (e) => beats.has(e.id) ? !lanes(e).includes("\u6B63\u6587") : !!e.fragment?.offstage || !prose.has(e.id) && (!!resolve2(e.fragment?.track) || /^暗线|^场外/.test(lane(e)) || !!e.decision || !!e.routine || !!e.response);
    return { lane, lanes, hidden, resolve: resolve2, declarations, prose, linked, beats };
  }
  function threads(v, tracks = storyTracks(v), evidence2 = eventEvidence(v)) {
    const latest2 = /* @__PURE__ */ new Map();
    const planned = /* @__PURE__ */ new Map();
    const changed = /* @__PURE__ */ new Map();
    const signals2 = /* @__PURE__ */ new Map();
    const pending = /* @__PURE__ */ new Map();
    for (const e of v.events) {
      if (e.at > v.through || !tracks.beats.has(e.id) && (!tracks.hidden(e) || e.status !== "success"))
        continue;
      for (const id2 of tracks.linked(e)) {
        latest2.set(id2, Math.max(e.at, latest2.get(id2) ?? 0));
        const proof = evidence2.get(e.id);
        for (const [index, m] of (e.messages ?? []).entries()) {
          const at = e.at + (m.delay ?? 0);
          if (at <= v.through && at >= (signals2.get(id2)?.at ?? -1))
            signals2.set(id2, { at, actor: m.to, via: m.via, source: e.id, index });
        }
        const delta = proof?.changes.at(-1);
        if (delta && delta.at >= (changed.get(id2)?.at ?? -1))
          changed.set(id2, {
            at: delta.at,
            event: e.id,
            effect: describeChange(delta),
            usedBy: proof?.uses.find((u) => u.changeIndices.includes(proof.changes.length - 1))?.id
          });
        const beat2 = tracks.beats.get(e.id)?.find((b) => b.threads.includes(id2));
        if (beat2) pending.set(id2, beat2.stakes.slice(0, 120));
      }
    }
    for (const a of v.project.actions) {
      if (!tracks.prose.has(a.id) && a.at > v.through)
        for (const id2 of tracks.linked(a)) planned.set(id2, Math.min(a.at, planned.get(id2) ?? Infinity));
    }
    return tracks.declarations.map((e) => ({
      id: e.id,
      name: e.name,
      last: latest2.get(e.id),
      next: planned.get(e.id),
      question: e.profile?.["\u6838\u5FC3\u95EE\u9898"]?.toString().slice(0, 160),
      stage: e.profile?.["\u9636\u6BB5"]?.toString().slice(0, 80),
      change: changed.get(e.id),
      signal: signals2.get(e.id),
      stakes: pending.get(e.id),
      summary: e.summary?.slice(0, 100)
    })).sort((a, b) => (a.last ?? -1) - (b.last ?? -1));
  }

  // src/project/script.ts
  function checkStructure(p, known) {
    function requireRef(ref) {
      if (!known.has(ref)) throw Error("\u627E\u4E0D\u5230\u5DF2\u767B\u8BB0\u7684\u5F15\u7528 " + ref);
    }
    for (const b of p.beats ?? []) {
      if (b.place) requireRef(b.place);
      for (const t of b.threads) if (t !== "\u6B63\u6587") requireRef("thread:" + t);
      for (const person of b.cast ?? []) requireRef(person.ref);
    }
    const pages = new Map(p.passages.map((t) => [t.id, t]));
    checkHistory(p, requireRef);
    const bound = /* @__PURE__ */ new Set();
    for (const work2 of p.works ?? []) {
      if (work2.id === "main" && !work2.prose) throw Error("main \u662F\u4E3B\u624B\u7A3F\uFF0C\u8BF7\u4E3A\u5176\u4ED6\u4F5C\u54C1\u6307\u5B9A\u72EC\u7ACB ID");
      const units = /* @__PURE__ */ new Set();
      for (const s of work2.style?.voices ?? []) requireRef("character:" + s.actor);
      for (const u of work2.units) {
        if (units.has(u.id)) throw Error("\u4F5C\u54C1\u5185\u7F16\u6392\u7F16\u53F7\u91CD\u590D " + u.id);
        units.add(u.id);
        for (const b of u.beats) requireRef("beat:" + b);
        if (u.pov) requireRef("character:" + u.pov);
        if (!u.show?.length && !u.reports?.length && !u.picks?.length)
          throw Error("\u7F16\u6392\u987B\u6307\u5B9A\u7247\u6BB5 picks\u3001\u53EF\u89C1\u6750\u6599 show \u6216\u5DF2\u9001\u8FBE\u6D88\u606F reports");
        if (u.reports?.length && !u.pov) throw Error("\u4F7F\u7528\u4EBA\u7269\u6D88\u606F\u8BF7\u6307\u5B9A\u89C6\u89D2\u4EBA\u7269 pov");
        if (!u.result) continue;
        const { pages: ids, blocks: blocks2 } = u.result;
        if (work2.id === "main" ? !ids || blocks2 : !blocks2 || ids) throw Error("\u4F5C\u54C1\u5185\u5BB9\u683C\u5F0F\u4E0E\u8F7D\u4F53\u4E0D\u7B26 " + u.id);
        if (blocks2) {
          for (const [i, b] of blocks2.entries()) {
            if (work2.module === "screenplay") {
              const kind = b.part?.type;
              if (!kind || kind === "heading" !== (i === 0) || kind === "end" !== (i === blocks2.length - 1) || b.shot || b.caption || b.seconds || b.covers && (kind === "heading" || kind === "end"))
                throw Error("\u5F71\u89C6\u5267\u672C\u9700\u8981\u573A\u5934\u3001\u6709\u5E8F\u8868\u6F14\u548C\u6536\u5C3E");
            } else if (b.part || (b.shot || b.covers) && (work2.module !== "storyboard" || work2.moduleVersion !== "2" || !b.shot || !b.seconds || !b.caption))
              throw Error("\u4F5C\u54C1\u5185\u5BB9\u4E0E\u955C\u5934\u683C\u5F0F\u4E0D\u7B26 " + u.id);
          }
        }
        if (u.result.pageVersions && u.result.pageVersions.length !== ids?.length)
          throw Error("\u6210\u7A3F\u7248\u672C\u987B\u4E0E\u6BB5\u843D\u9010\u4E00\u5BF9\u5E94 " + u.id);
        for (const id2 of ids ?? []) {
          if (!pages.has(id2) || bound.has(id2)) throw Error("\u624B\u7A3F\u6BB5\u843D\u7F3A\u5931\u6216\u91CD\u590D\u7ED1\u5B9A " + id2);
          if (pages.get(id2).reveals.length) throw Error("\u5267\u672C\u6BB5\u843D\u8BF7\u7528 work.write \u7684 disclosed \u6807\u8BB0\u672C\u573A\u6D88\u606F");
          bound.add(id2);
        }
      }
    }
    for (const t of pages.values())
      if (t.outcome && !bound.has(t.id)) throw Error("\u5931\u8D25\u4E8B\u4EF6\u987B\u7531\u5DF2\u6838\u5BF9\u7684\u5267\u672C\u548C\u7F16\u6392\u652F\u6491 " + t.id);
    checkManuscriptOrder(p);
  }
  function matchesPages(u, versions2) {
    const r = u.result;
    return !r?.pages || r.pages.every((id2, i) => versions2.get(id2) === r.pageVersions?.[i]);
  }
  function scriptIndex(v, at = v.through) {
    const beats = new Map(v.project.beats?.map((b) => [b.id, b]));
    const events = new Map(v.events.filter((e) => e.at <= at).map((e) => [e.id, e]));
    const actions = new Map(v.project.actions.map((a) => [a.id, a]));
    const evidence2 = eventEvidence(v, at);
    const projectEvent = authorEvent(v.events, v.project);
    const keys = /* @__PURE__ */ new Set();
    for (const b of beats.values())
      if (b.history?.kind === "scene")
        for (const step of b.history.steps ?? []) for (const f of step.facts ?? []) keys.add(f.key);
    const values = /* @__PURE__ */ new Map();
    if (keys.size)
      for (const e of events.values())
        for (const [key3, value3] of Object.entries(e.sets)) {
          if (!keys.has(key3)) continue;
          const list4 = values.get(key3) ?? [];
          list4.push({ at: e.at, value: value3 });
          values.set(key3, list4);
        }
    function factAt(key3, at2) {
      const list4 = values.get(key3);
      if (!list4) return;
      let lo = 0, hi = list4.length;
      while (lo < hi) {
        const mid = lo + hi >>> 1;
        if (list4[mid].at <= at2) lo = mid + 1;
        else hi = mid;
      }
      return list4[lo - 1]?.value;
    }
    const waiting = new Map(v.waiting.map((w) => [w.id, w]));
    const uses2 = /* @__PURE__ */ new Map();
    for (const w of v.project.works ?? []) {
      const { byUnit } = assessDelivery(w);
      for (const u of w.units)
        for (const id2 of u.beats) {
          const list4 = uses2.get(id2) ?? [];
          list4.push({ work: w.id, unit: u.id, ready: !byUnit.has(u.id) });
          uses2.set(id2, list4);
        }
    }
    function inspect2(b) {
      const eventsInBeat = b.sources.map((ref) => {
        const id2 = sourceId(ref);
        const e = events.get(id2);
        const reviewed = e && projectEvent(e);
        const planned = actions.get(id2);
        const proof = evidence2.get(id2);
        const delivered = e?.messages.flatMap((m, i) => {
          const time4 = e.at + (m.delay ?? 0);
          return time4 <= at ? [{ at: time4, to: m.to, via: m.via, index: i }] : [];
        }) ?? [];
        return {
          id: id2,
          at: e?.at ?? planned?.at,
          actor: e?.actor ?? planned?.actor,
          status: e?.status ?? (waiting.has(id2) ? "waiting" : planned ? "planned" : "missing"),
          issues: e?.issues ?? waiting.get(id2)?.issues ?? [],
          changes: proof?.changes ?? [],
          uses: proof?.uses ?? [],
          delivered,
          causes: e?.causes ?? [],
          informedBy: reviewed?.informedBy ?? [],
          ...reviewed?.considered && { considered: reviewed.considered }
        };
      });
      const state = eventsInBeat.some((e) => ["planned", "waiting", "missing"].includes(e.status)) ? "\u5F85\u51B3" : eventsInBeat.some((e) => e.uses.length) ? "\u6709\u540E\u7EED\u5F71\u54CD" : eventsInBeat.some((e) => e.changes.length) ? "\u5C40\u9762\u53D8\u5316" : b.turn ? "\u53D9\u4E8B\u5224\u65AD" : eventsInBeat.some((e) => e.delivered.length) ? "\u6D88\u606F\u5DF2\u9001\u8FBE" : "\u4EC5\u8BB0\u5F55";
      return { ...b, state, evidence: eventsInBeat, works: uses2.get(b.id) ?? [] };
    }
    const pages = new Map(v.project.passages.map((p) => [p.id, p]));
    const pageVersions = new Map(v.project.passages.map((p) => [p.id, p.version]));
    return { beats, events, actions, evidence: evidence2, inspect: inspect2, pages, pageVersions, factAt, through: at };
  }
  function unitSources(u, index) {
    const beats = u.beats.map((id2) => {
      const b = index.beats.get(id2);
      if (!b) throw Error("\u7F16\u6392\u5F15\u7528\u7684\u5267\u672C\u4E0D\u5B58\u5728 " + id2);
      return b;
    });
    const sources2 = [...new Set(beats.flatMap((b) => b.sources))];
    const events = sources2.map((ref) => {
      const e = index.events.get(sourceId(ref));
      if (!e) throw Error("\u5267\u672C\u5C1A\u672A\u88C1\u51B3 " + ref + "\uFF0C\u6838\u5BF9\u6761\u4EF6\u4E0E advance \u65F6\u523B");
      return e;
    });
    const anchor2 = events.reduce((a, b) => b.at > a.at ? b : a);
    const at = u.at ?? anchor2.at;
    const later = events.filter((e) => e.at > at);
    if (later.length && (!u.tellingAt || later.some((e) => !u.reports?.some((r) => r.source === "event:" + e.id))))
      throw Error("\u7F16\u6392\u65E9\u4E8E\u5267\u672C\u7ED3\u679C\uFF0C\u8BF7\u6309\u65F6\u523B\u62C6\u5206 " + u.id);
    const facets = selectedFacets(u, beats, index, at);
    const through = u.tellingAt ?? at;
    const reports = (u.reports ?? []).map((r) => {
      const event = index.events.get(sourceId(r.source));
      const m = event?.messages[r.index];
      if (!event || !m || !sources2.includes(r.source) || m.to !== u.pov || event.at + (m.delay ?? 0) > through)
        throw Error("\u6240\u9009\u6D88\u606F\u987B\u6765\u81EA\u672C\u573A\u8282\u70B9\uFF0C\u4E14\u5728\u672C\u573A\u65F6\u523B\u5DF2\u9001\u8FBE\u89C6\u89D2\u4EBA\u7269");
      return {
        at: event.at + (m.delay ?? 0),
        via: m.via,
        believes: m.believes,
        note: m.memory?.note,
        detail: m.fragment?.detail
      };
    });
    const selection = facets.length || reports.length ? JSON.stringify({ facets, reports }) : void 0;
    if (u.selection !== void 0 && u.selection !== selection)
      throw Error("\u6240\u9009\u6D88\u606F\u6216\u7247\u6BB5\u5DF2\u53D8\u5316\uFF0C\u8BF7\u7528 work.plan \u91CD\u65B0\u9009\u53D6\u6750\u6599\uFF0C\u6838\u5BF9\u539F\u7A3F\u540E\u518D\u5199");
    return { beats, events, anchor: anchor2, at, reports, facets, selection };
  }
  function pinSelection(u, index) {
    if (u.selection !== void 0 || !u.picks?.length && !u.reports?.length) return;
    const { selection } = unitSources(u, index);
    if (selection) u.selection = selection;
  }
  function mainPageId(unit2, position2, digest) {
    return (unit2.length <= 196 ? unit2 : "unit-" + digest(unit2)) + "-" + position2;
  }
  function unitById(p, workId, id2) {
    const work2 = p.works?.find((w) => w.id === workId);
    const unit2 = work2?.units.find((u) => u.id === id2);
    if (!work2 || !unit2) throw Error("\u627E\u4E0D\u5230\u7F16\u6392\uFF0C\u8BF7\u5148\u7528 work.plan \u6307\u5B9A\u5267\u672C\u548C\u62AB\u9732\u6750\u6599");
    return { work: work2, unit: unit2 };
  }
  function readableBlocks(p, w, u) {
    if (w.id !== "main") return u.result?.blocks ?? [];
    const ids = new Set(u.result?.pages);
    return p.passages.filter((t) => ids.has(t.id)).map((t) => ({ text: t.text }));
  }

  // src/project/bindings.ts
  function bindingIndex(p, work2) {
    const groups = /* @__PURE__ */ new Map();
    const positions = /* @__PURE__ */ new Map();
    for (const [i, page] of p.passages.entries()) {
      const group2 = groups.get(page.event) ?? [];
      group2.push(page);
      groups.set(page.event, group2);
      positions.set(page.id, i);
    }
    const owner = /* @__PURE__ */ new Map();
    const range = /* @__PURE__ */ new Map();
    let last = -1;
    for (const u of work2.units) {
      range.set(u.id, { start: last + 1, end: p.passages.length });
      for (const id2 of u.result?.pages ?? []) {
        owner.set(id2, u.id);
        last = positions.get(id2);
      }
    }
    let next = p.passages.length;
    for (const u of [...work2.units].reverse()) {
      range.get(u.id).end = next;
      if (u.result?.pages) next = positions.get(u.result.pages[0]);
    }
    return (u, event, anchor2) => {
      if (work2.id !== "main" || work2.module !== "novel") throw Error("\u53EA\u80FD\u628A\u65E7\u6B63\u6587\u5173\u8054\u5230\u4E3B\u624B\u7A3F\u5C0F\u8BF4\u573A\u6B21");
      if (anchor2.id !== event || anchor2.status !== "success")
        throw Error("\u8BF7\u5F15\u7528\u672C\u573A\u5DF2\u7ECF\u6210\u529F\u53D1\u751F\u7684\u539F\u624B\u7A3F\u4E8B\u4EF6 " + anchor2.id);
      if (!u.result && (u.tellingAt ?? u.at ?? anchor2.at) !== anchor2.at)
        throw Error("\u5173\u8054\u4F1A\u6539\u53D8\u65E7\u7A3F\u62AB\u9732\u65F6\u523B\uFF0C\u8BF7\u5148\u6309\u539F\u4E8B\u4EF6 T" + anchor2.at + " \u6838\u5BF9\u7F16\u6392");
      const pages = groups.get(event) ?? [];
      const start2 = positions.get(pages[0]?.id);
      if (!pages.length || pages.length > 100 || pages.some((page, i) => page !== p.passages[start2 + i]))
        throw Error("\u8BE5\u4E8B\u4EF6\u987B\u6709\u8FDE\u7EED\u7684 1\u2013100 \u6BB5\u65E7\u6B63\u6587");
      if (pages.some((page) => page.reveals.length || page.outcome))
        throw Error("\u542B\u539F\u6709\u62AB\u9732\u6216\u7279\u6B8A\u7ED3\u679C\u7684\u6BB5\u843D\u987B\u5148\u9010\u6BB5\u590D\u6838\uFF0C\u4E0D\u80FD\u76F4\u63A5\u5173\u8054");
      for (const page of pages) {
        const claimed = owner.get(page.id);
        if (claimed && claimed !== u.id) throw Error("\u8BE5\u6BB5\u5DF2\u5173\u8054\u4E3B\u624B\u7A3F\u573A\u6B21 " + claimed);
      }
      const slot = range.get(u.id);
      if (start2 < slot.start || start2 + pages.length > slot.end)
        throw Error("\u8BF7\u6309\u539F\u6587\u987A\u5E8F\u7F16\u6392\uFF0C\u5FC5\u8981\u65F6\u7528 work.plan \u7684 before \u6307\u5B9A\u63D2\u5165\u4F4D\u7F6E");
      return pages;
    };
  }

  // src/project/unitRemoval.ts
  var removalModes = ["plan", "unbind", "result"];
  var removalTitle = { plan: "\u53D6\u6D88\u672A\u5199\u7F16\u6392", unbind: "\u89E3\u7ED1\u5E76\u4FDD\u7559\u6B63\u6587", result: "\u79FB\u9664\u6210\u7A3F" };
  function unitRemoval(p, w, u, mode, events) {
    const pages = new Set(u.result?.pages);
    const requiredBy = w.units.filter((v) => v.requires?.some((r) => r.unit === u.id)).map((v) => v.id);
    const promises = p.promises.filter((q) => [q.seed, ...q.evidence, q.payoff].some((a) => a && pages.has(a.passage))).map((q) => q.question);
    const assets2 = p.assets.filter((a) => a.links?.some((l) => l.kind === "passage" && pages.has(l.id))).map((a) => a.name);
    function blocker() {
      if (requiredBy.length) return "\u540E\u573A\u4F9D\u8D56\u672C\u573A\u62AB\u9732\uFF0C\u8BF7\u5148\u8C03\u6574\u524D\u7F6E\u8981\u6C42 \xB7 " + requiredBy[0];
      if (mode === "plan") return u.result ? "\u5DF2\u6709\u6210\u7A3F\uFF0C\u8BF7\u5148\u5904\u7406\u6210\u7A3F\u6216\u89E3\u7ED1\u65E7\u6BB5" : void 0;
      if (!u.result) return "\u672C\u573A\u5C1A\u65E0\u6210\u7A3F";
      if (mode === "result") {
        if (promises.length || assets2.length) return "\u6B63\u6587\u4ECD\u88AB\u4F0F\u7B14\u6216\u7D20\u6750\u5F15\u7528\uFF0C\u8BF7\u5148\u5904\u7406\u5F15\u7528";
        return;
      }
      if (w.id !== "main" || !pages.size) return "\u53EA\u6709\u4E3B\u624B\u7A3F\u53EF\u4EE5\u89E3\u7ED1\u65E7\u6BB5";
      if (u.result.draft) return "\u9636\u6BB5\u7A3F\u4E0D\u80FD\u89E3\u7ED1\u4E3A\u8BFB\u8005\u6B63\u6587";
      if (p.passages.some((t) => pages.has(t.id) && t.outcome)) return "\u7279\u6B8A\u7ED3\u679C\u4ECD\u9700\u5267\u672C\u4F9D\u636E\uFF0C\u4E0D\u80FD\u89E3\u7ED1";
      const time4 = u.tellingAt ?? u.at;
      if (time4 !== void 0 && p.passages.some((t) => pages.has(t.id) && time4 > (events.get(t.event)?.at ?? -1)))
        return "\u672C\u573A\u89E3\u7ED1\u4F1A\u6539\u53D8\u62AB\u9732\u65F6\u95F4\uFF0C\u8BF7\u5148\u6838\u5BF9\u8BB2\u8FF0\u65F6\u523B";
    }
    return {
      work: w.id,
      unit: u.id,
      mode,
      title: removalTitle[mode],
      pages: pages.size,
      blocks: u.result?.blocks?.length ?? 0,
      uses: u.result?.uses?.length ?? 0,
      disclosed: u.result?.disclosed?.length ?? 0,
      requiredBy,
      promises,
      assets: assets2,
      blocked: blocker()
    };
  }

  // src/project/material.ts
  function material(work2, unit2, index, through) {
    const { beats, events, anchor: anchor2, at, reports, facets } = unitSources(unit2, index);
    if ((unit2.tellingAt ?? at) > through) throw Error("\u8FD9\u573A\u620F\u7684\u65F6\u523B\u5C1A\u672A\u5230\u8FBE");
    const { result: _, version: planVersion, id: id2, ...plan3 } = unit2;
    const basis = {
      work: work2.id,
      module: work2.module,
      moduleVersion: work2.moduleVersion,
      unit: id2,
      planVersion,
      plan: plan3,
      beats,
      events: events.map((e) => ({
        id: e.id,
        at: e.at,
        actor: e.actor,
        status: e.status,
        issues: e.issues,
        causes: e.causes,
        informedBy: e.informedBy,
        sets: e.sets,
        changes: index.evidence.get(e.id)?.changes.filter((d) => d.at <= at)
      })),
      reports
    };
    return { anchor: anchor2, at, reports, basis, facets };
  }
  function visibleScene(p, work2, u, source) {
    const { at, reports } = source;
    const pov = p.entities?.find((e) => e.kind === "character" && e.id === u.pov)?.name;
    if (u.pov && !pov) throw Error("\u8BF7\u767B\u8BB0\u89C6\u89D2\u4EBA\u7269\u6863\u6848");
    const style2 = work2.style;
    const voice = style2?.voices?.find((v) => v.actor === u.pov)?.voice;
    const scene2 = {
      at,
      pov,
      ...!pov && u.view && { view: u.view },
      entry: u.entry,
      visible: [...source.facets.map((f) => f.facet.text), ...u.show ?? []],
      ...u.show?.length && { prompts: u.show.map((_, i) => source.facets.length + i) },
      ...source.facets.length && {
        perceptions: source.facets.map(({ at: at2, facet }, index) => ({
          index,
          at: at2,
          ...facet.via && { via: facet.via },
          ...facet.verbatim && { verbatim: true },
          ...u.pov && facet.viewer === u.pov && facet.spokenBy && { spokenBy: facet.spokenBy },
          ...facet.pace && { pace: facet.pace },
          ...facet.transition && { transition: facet.transition }
        }))
      },
      ...u.tellingAt !== void 0 && { tellingAt: u.tellingAt },
      reports,
      goal: u.goal,
      stop: u.stop,
      direction: u.direction,
      ...u.spec && { spec: u.spec },
      ...style2 && {
        style: { guide: style2.guide, examples: style2.examples?.slice(0, 2), avoid: style2.avoid, voice }
      }
    };
    return structuredClone(scene2);
  }

  // src/project/historyReview.ts
  function quoteText(block2) {
    return [block2.text, block2.caption, ...block2.shot?.dialogue?.map((d) => d.line) ?? []].filter(Boolean).join("\n");
  }
  function usageEvidence(p, w, u, lookup2) {
    const result2 = u.result;
    if (!result2?.uses?.length) return [];
    const pages = result2.pages ? lookup2 ?? new Map(p.passages.map((row2) => [row2.id, row2])) : void 0;
    return result2.uses.map((link) => {
      const selected = u.picks?.[link.pick];
      const reference2 = (result2.evidence?.picks ?? u.picks)?.[link.pick];
      const samePlan = !result2.evidence || result2.evidence.plan === u.version && !!reference2 && !!selected && pickKey(reference2) === pickKey(selected);
      const pos = link.row - 1;
      const page = result2.pages?.[pos];
      const raw = page && pages?.get(page);
      const block2 = result2.blocks?.[pos];
      const text3 = raw ? raw.text : block2 && quoteText(block2);
      const shot2 = block2?.shot?.id;
      const expired = !samePlan || !!raw && raw.version !== result2.pageVersions?.[pos];
      const located = !!reference2 && !!text3 && text3.includes(link.quote) && shot2 === link.shot;
      return {
        reference: reference2,
        page,
        shot: shot2,
        link,
        expired,
        located,
        active: located && !expired && !result2.draft,
        work: w.id,
        unit: u.id
      };
    });
  }

  // src/project/workReferences.ts
  var pick2 = arrangement.shape.picks.unwrap().element;
  var pickInputs = external_exports.array(
    external_exports.preprocess(
      (value3) => typeof value3 === "string" ? { facet: value3 } : value3,
      pick2.partial({ beat: true, step: true })
    )
  ).min(1).max(64);
  var useInputs = external_exports.array(
    external_exports.preprocess(
      (value3) => typeof value3 === "string" ? { quote: value3 } : value3,
      uses.element.partial({ pick: true, row: true })
    )
  ).max(128);
  var defaultDirection = {
    goal: "\u901A\u8FC7\u53EF\u89C1\u7EC6\u8282\u5C55\u5F00\u8FD9\u4E00\u573A",
    stop: "\u5230\u8FBE\u672C\u573A\u6700\u540E\u4E00\u4E2A\u53EF\u62AB\u9732\u7684\u52A8\u4F5C\u6216\u56DE\u5E94"
  };
  var WorkReferenceError = class extends Error {
    constructor(message, target, field4, candidates) {
      super(
        target.work + "/" + target.unit + " \xB7 " + field4 + " " + message + (candidates.length ? "\uFF0C\u5019\u9009 " + JSON.stringify(candidates).slice(0, 300) : "")
      );
      this.target = target;
      this.field = field4;
      this.candidates = candidates;
    }
  };
  function resolvePicks(p, ids, input, target) {
    if (input.every((r) => r.beat && r.step)) return input;
    const selected = new Set(ids);
    const available = (p.beats ?? []).filter((b) => selected.has(b.id));
    return input.map(({ beat: beat2, step, facet }, i) => {
      if (beat2 && step) return { beat: beat2, step, facet };
      const candidates = [];
      for (const b of available) {
        if (beat2 && b.id !== beat2) continue;
        for (const s of stepsOf(b)) {
          if (step && s.id !== step) continue;
          if (s.facets?.some((f) => f.id === facet)) candidates.push({ beat: b.id, step: s.id, facet });
          if (candidates.length === 4) break;
        }
        if (candidates.length === 4) break;
      }
      if (candidates.length !== 1)
        throw new WorkReferenceError(
          "\u65E0\u6CD5\u552F\u4E00\u5B9A\u4F4D\u7247\u6BB5\uFF0C\u8BF7\u7ED9\u5B8C\u6574\u7684 beat\u3001step\u3001facet",
          target,
          "picks." + i,
          candidates
        );
      return candidates[0];
    });
  }
  function resolveUses(input, work2, unit2, content) {
    const target = { work: work2, unit: unit2.id };
    const count2 = unit2.picks?.length ?? 0;
    let texts;
    return input.map((link, i) => {
      let { pick: pick3, row: row2, shot: shot2 } = link;
      if (pick3 === void 0) {
        if (count2 !== 1)
          throw new WorkReferenceError(
            "\u8BF7\u6309\u672C\u573A picks \u7684\u4E0B\u6807\u660E\u786E\u6307\u5B9A pick\uFF0C\u4ECE 0 \u8BA1",
            target,
            "uses." + i + ".pick",
            Array.from({ length: count2 }, (_, n) => n)
          );
        pick3 = 0;
      }
      if (row2 === void 0) {
        texts ??= content.map(quoteText);
        const matches2 = texts.flatMap(
          (text3, n) => (shot2 === void 0 || content[n].shot?.id === shot2) && text3.includes(link.quote) ? [n + 1] : []
        );
        if (matches2.length !== 1)
          throw new WorkReferenceError(
            matches2.length ? "\u539F\u53E5\u8DE8\u884C\u91CD\u590D\uFF0C\u8BF7\u6307\u5B9A row\uFF0C\u4ECE 1 \u8BA1" : "\u627E\u4E0D\u5230\u8BE5\u539F\u53E5\uFF0C\u8BF7\u6838\u5BF9\u672C\u573A\u6210\u7A3F\u548C\u955C\u53F7",
            target,
            "uses." + i + ".row",
            matches2
          );
        row2 = matches2[0];
        shot2 ??= content[row2 - 1].shot?.id;
      }
      return { pick: pick3, row: row2, quote: link.quote, ...shot2 && { shot: shot2 } };
    });
  }

  // src/plugins/works.ts
  var text = external_exports.string().trim().min(1).max(2e4);
  var paragraphs = external_exports.array(text).min(1).max(100);
  var novel = {
    id: "novel",
    version: "1",
    prose: true,
    help: "paragraphs \u4E3A\u5B57\u7B26\u4E32\u6570\u7EC4\uFF0C\u6BCF\u4E2A\u5143\u7D20\u4E00\u6BB5\u3002",
    prepare: (scene2) => (scene2.style ? "\u6309\u6587\u98CE\u3001\u89C6\u89D2\u58F0\u7EBF\u548C\u672C\u573A\u8C03\u8282\u5199\u6B63\u6587\u3002" : "\u8D34\u8FD1\u5F53\u4E0B\u611F\u5B98\uFF0C\u4FDD\u6301\u53D9\u8FF0\u8DDD\u79BB\u3002") + "\u8BA9\u4EBA\u7269\u5148\u6CE8\u610F\u5BF9\u81EA\u5DF1\u6709\u5206\u91CF\u7684\u4E8B\u3002\u542C\u6E05\u5BF9\u65B9\u7B54\u4E86\u4EC0\u4E48\u3001\u907F\u5F00\u4E86\u4EC0\u4E48\uFF0C\u7ED9\u53CD\u5E94\u7559\u51FA\u957F\u77ED\u4E0D\u540C\u7684\u65F6\u95F4\u3002\u5199\u5230\u505C\u7B14\u5904\uFF0C\u7559\u7ED9\u8BFB\u8005\u4F53\u4F1A\u3002\u5148\u6210\u6BB5\uFF0C\u518D\u4ECE\u539F\u53E5\u6807\u5F15\u6587\u3002" + (scene2.perceptions?.some((f) => f.spokenBy) ? "\u5BF9\u767D spokenBy \u4E3A pov \u65F6\u662F\u89C6\u89D2\u4EBA\u7269\u81EA\u5DF1\u8BF4\uFF0Cother \u53EA\u8BF4\u660E\u522B\u4EBA\u8BF4\uFF0C\u4E0D\u6307\u660E\u662F\u8C01\u3002\u6362\u4EBA\u8BF4\u8BDD\u65F6\u8BA9\u8BFB\u8005\u542C\u5F97\u51FA\u6765\u3002" : "") + (scene2.perceptions?.some((f) => f.pace || f.transition) ? "\u6309\u5BF9\u5E94\u7247\u6BB5\u7684 pace \u5C55\u5F00 linger \u6216\u7565\u5199 brief\uFF0Ctransition \u53EF\u63A5\u7EED continue\u3001\u8DF3\u5207 cut \u6216\u56DE\u5230\u6B64\u7EBF return\u3002" : ""),
    output: paragraphs.transform((rows2) => rows2.map((text3) => ({ text: text3 }))),
    review(scene2, rows2) {
      const avoid = scene2.style?.avoid ?? [];
      return avoid.flatMap((term) => {
        const i = rows2.findIndex((b) => b.text.includes(term));
        return i < 0 ? [] : ["\u7B2C " + (i + 1) + " \u6BB5\u51FA\u73B0\u614E\u7528\u8BCD\u300C" + term + "\u300D"];
      });
    },
    export: (rows2) => rows2.map((b) => b.text).join("\n\n")
  };
  var comic = {
    id: "comic",
    version: "1",
    help: "output \u4E3A [{image,dialogue?}]\uFF0C\u4E00\u683C\u4E00\u9879\u3002",
    prepare: () => "\u6309\u9605\u8BFB\u987A\u5E8F\u5206\u683C\u3002\u6BCF\u683C\u53EA\u9009\u4E00\u4E2A\u53EF\u89C1\u77AC\u95F4\uFF0C\u4EA4\u4EE3\u4EBA\u7269\u4F4D\u7F6E\u4E0E\u9053\u5177\u53BB\u5411\u3002\u5BF9\u767D\u53EF\u7701\u3002",
    output: external_exports.array(external_exports.object({ image: text, dialogue: text.optional() }).strict()).min(1).max(100).transform((rows2) => rows2.map((b) => ({ text: b.image, caption: b.dialogue }))),
    export: (rows2) => rows2.map((b, i) => "\u7B2C " + (i + 1) + " \u683C\u3000" + b.text + (b.caption ? "\n\n> " + b.caption : "")).join("\n\n")
  };
  var storyboard = {
    id: "storyboard",
    version: "1",
    help: "output \u4E3A [{shot,seconds,sound?}]\uFF0C\u4E00\u955C\u4E00\u9879\u3002",
    prepare: () => "\u5199\u51FA\u666F\u522B\u3001\u955C\u5934\u5185\u52A8\u4F5C\u3001\u65F6\u957F\u548C\u73B0\u573A\u58F0\u97F3\uFF0C\u4FDD\u6301\u89C6\u7EBF\u4E0E\u8FD0\u52A8\u65B9\u5411\u8FDE\u8D2F\u3002",
    output: external_exports.array(
      external_exports.object({ shot: text, seconds: external_exports.number().finite().positive().max(3600), sound: text.optional() }).strict()
    ).min(1).max(100).transform((rows2) => rows2.map((b) => ({ text: b.shot, seconds: b.seconds, caption: b.sound }))),
    export: (rows2) => rows2.map(
      (b, i) => "\u955C\u5934 " + (i + 1) + " \xB7 " + b.seconds + " \u79D2\u3000" + b.text + (b.caption ? "\n\n\u58F0\u97F3\u3000" + b.caption : "")
    ).join("\n\n")
  };
  function ensureWork(p, registry, id2, module) {
    const found = p.works?.find((w) => w.id === id2);
    if (found && module && found.module !== module) throw Error("\u6362\u5A92\u4ECB\u8BF7\u65B0\u5EFA\u4F5C\u54C1\uFF0C\u4FDD\u7559\u539F\u7A3F");
    if (!found && id2 !== "main" && !module) throw Error("\u8BF7\u5148\u7528 work.profile \u6307\u5B9A\u4F5C\u54C1 ID \u548C module");
    const adapter = registry.workModule(found?.module ?? module ?? "novel", found?.moduleVersion);
    if (found) return found;
    const work2 = {
      id: id2,
      title: id2 === "main" ? "\u4E3B\u624B\u7A3F" : id2,
      module: adapter.id,
      moduleVersion: adapter.version,
      prose: !!adapter.prose,
      units: []
    };
    (p.works ??= []).push(work2);
    return work2;
  }
  var plan2 = arrangement.extend({
    picks: pickInputs.optional(),
    goal: arrangement.shape.goal.default(defaultDirection.goal),
    stop: arrangement.shape.stop.default(defaultDirection.stop),
    work: id.optional(),
    unit: id,
    before: id.optional()
  });
  var scene = plan2.omit({ beats: true, unit: true }).extend({ unit: id.optional() });
  function arrange(p, input, version3, ctx) {
    const { work: workId = "main", unit: key3, before, ...rest } = input;
    const work2 = ensureWork(p, ctx.registry, workId);
    if (rest.spec && !["screenplay", "storyboard"].includes(work2.module))
      throw Error("spec \u4EC5\u7528\u4E8E\u5F71\u89C6\u5267\u672C\u4E0E\u5206\u955C");
    if (work2.module !== "storyboard" && (rest.spec?.seconds || rest.spec?.fps || rest.spec?.keyPoses))
      throw Error("\u9010\u955C\u8BA1\u65F6\u4E0E\u5173\u952E\u59FF\u52BF\u8BF7\u7F16\u6392\u5230\u5206\u955C\u4F5C\u54C1");
    if (rest.spec?.keyPoses && !rest.spec.fps) throw Error("\u5173\u952E\u59FF\u52BF\u8BF7\u6307\u5B9A\u672C\u573A\u5E27\u7387 spec.fps");
    const old = work2.units.find((u) => u.id === key3);
    const picks = rest.picks && resolvePicks(p, rest.beats, rest.picks, { work: workId, unit: key3 });
    const next = unit.parse({ ...rest, ...picks && { picks }, id: key3, version: version3, result: old?.result });
    if (old && (!before || work2.units[work2.units.indexOf(old) + 1]?.id === before)) {
      const { selection, version: _, ...previous } = old;
      const { version: __, ...proposed } = next;
      if (JSON.stringify(previous) === JSON.stringify(proposed)) {
        if (!old.reports?.length && !old.picks?.length) return;
        if (selection)
          try {
            unitSources(old, ctx.script());
            return;
          } catch {
          }
      }
    }
    put(work2.units, next, byId);
    if (before) {
      if (key3 === before || work2.id === "main" && old?.result) throw Error("\u5DF2\u6709\u6210\u7A3F\u6539\u987A\u5E8F\u8BF7\u7528 work.order");
      work2.units.splice(work2.units.indexOf(next), 1);
      const i = work2.units.findIndex((u) => u.id === before);
      if (i < 0) throw Error("\u7F16\u6392\u4F4D\u7F6E\u4E0D\u5B58\u5728 " + before);
      work2.units.splice(i, 0, next);
    }
  }
  var workCommands = {
    "work.remove": operation(
      external_exports.object({ op: external_exports.literal("work.remove"), work: id.optional(), unit: id, mode: external_exports.enum(removalModes) }).strict(),
      "work.remove(work?,unit,mode) \u5148\u7528 world_read({scene:{work,unit},removal:mode}) \u67E5\u5F71\u54CD\u3002plan \u53D6\u6D88\u672A\u5199\u7F16\u6392\uFF0Cunbind \u89E3\u7ED1\u4E3B\u624B\u7A3F\u5E76\u4FDD\u7559\u6B63\u6587\uFF0Cresult \u79FB\u9664\u672C\u573A\u5168\u90E8\u6210\u7A3F\uFF08\u5305\u62EC\u6240\u7ED1\u5B9A\u6B63\u6587\uFF09\u3002\u540E\u4E24\u8005\u4FDD\u7559\u7F16\u6392\uFF0C\u5747\u64A4\u56DE\u672C\u573A\u5F15\u6587\u4E0E\u6D88\u606F\u62AB\u9732\u3002\u5F85\u4F5C\u8005\u91C7\u7EB3\u751F\u6548\u3002",
      (p, c, _, ctx) => {
        const { work: work2, unit: unit2 } = unitById(p, c.work ?? "main", c.unit);
        const impact2 = unitRemoval(p, work2, unit2, c.mode, ctx.script().events);
        if (impact2.blocked) throw Error(impact2.blocked);
        if (c.mode === "plan") {
          work2.units.splice(work2.units.indexOf(unit2), 1);
          return;
        }
        if (c.mode === "result" && unit2.result?.pages) {
          const ids = new Set(unit2.result.pages);
          p.passages = p.passages.filter((t) => !ids.has(t.id));
        }
        delete unit2.result;
      }
    ),
    "work.order": operation(
      external_exports.object({ op: external_exports.literal("work.order"), work: id.optional(), unit: id, before: id.optional() }).strict(),
      "work.order(work?,unit,before?) \u53EA\u6539\u672C\u4F5C\u987A\u5E8F\uFF0C\u79FB\u5230\u6307\u5B9A\u573A\u4E4B\u524D\uFF0C\u7701\u7565 before \u79FB\u81F3\u672B\u5C3E\u3002\u4FDD\u7559\u539F\u6587\u3001\u5F15\u6587\u7248\u672C\u4E0E\u4E16\u754C\u65F6\u95F4\uFF0C\u6838\u5BF9\u4F0F\u7B14\u3002",
      (p, c) => {
        const { work: work2, unit: unit2 } = unitById(p, c.work ?? "main", c.unit);
        const i = work2.units.indexOf(unit2);
        work2.units.splice(i, 1);
        const target = c.before ? work2.units.findIndex((u) => u.id === c.before) : work2.units.length;
        if (target < 0) throw Error("\u8BF7\u6307\u5B9A\u53E6\u4E00\u573A\u7684\u7F16\u53F7");
        work2.units.splice(target, 0, unit2);
        if (work2.id !== "main" || !unit2.result?.pages) return;
        const ids = new Set(unit2.result.pages);
        const original2 = p.passages.filter((t) => ids.has(t.id));
        const start2 = p.passages.indexOf(original2[0]);
        if (original2.some((t, i2) => p.passages[start2 + i2] !== t))
          throw Error("\u672C\u573A\u6B63\u6587\u5DF2\u62C6\u5F00\uFF0C\u8BF7\u5148\u6838\u5BF9\u76F8\u5173\u6BB5\u843D");
        p.passages.splice(start2, original2.length);
        const next = work2.units.slice(target + 1).find((u) => u.result?.pages);
        const position2 = next ? p.passages.findIndex((t) => t.id === next.result.pages[0]) : p.passages.length;
        p.passages.splice(position2, 0, ...original2);
      }
    ),
    "work.profile": operation(
      external_exports.object({
        op: external_exports.literal("work.profile"),
        work: id.optional(),
        title: id.optional(),
        module: id.optional(),
        style: style.nullable().optional(),
        styleFrom: id.optional()
      }).strict().refine((c) => !c.styleFrom || c.style === void 0, "style \u4E0E styleFrom \u53EA\u7528\u4E00\u4E2A"),
      "work.profile(work?,title?,module?,style?,styleFrom?) \u4E3B\u624B\u7A3F\u9ED8\u8BA4 main / novel\u3002\u65B0\u4F5C\u7ED9\u72EC\u7ACB work \u548C module\u3002style={guide,examples?:string[],avoid?:string[],voices?:[{actor,voice}]} \u4E3A\u5141\u8BB8\u7ED9\u5199\u7A3F\u8005\u7684\u7EAF\u6587\u98CE\u8D44\u6599\uFF0C\u6574\u4EFD\u66F4\u65B0\uFF0Cnull \u6062\u590D\u9ED8\u8BA4\u3002styleFrom \u53EF\u590D\u5236\u672C\u4E66\u53E6\u4E00\u4F5C\u54C1\u7684\u6587\u98CE\u3002",
      (p, c, version3, ctx) => {
        const work2 = ensureWork(p, ctx.registry, c.work ?? "main", c.module);
        if (c.title) work2.title = c.title;
        if (c.styleFrom) {
          const source = p.works?.find((w) => w.id === c.styleFrom)?.style;
          if (!source) throw Error("\u539F\u4F5C\u54C1\u6CA1\u6709\u53EF\u590D\u7528\u7684\u6587\u98CE");
          work2.style = { ...structuredClone(source), version: version3 };
        }
        if (c.style === null) delete work2.style;
        else if (c.style) work2.style = { ...c.style, version: version3 };
      }
    ),
    "work.plan": operation(
      plan2.extend({ op: external_exports.literal("work.plan") }),
      'work.plan(work?,unit,beats:[\u5267\u60C5\u8282\u70B9ID],pov?,view?,at?,tellingAt?,entry?,picks?:[{beat,step,facet}],show?:string[],reports?:[{source:"event:\u4E8B\u4EF6ID",index:0}],requires?:[{unit,beat,step,facet}],goal?,stop?,direction?,before?,spec?) \u53EF\u7B80\u5199 picks:["\u7247\u6BB5ID"]\uFF0C\u672C\u573A\u5185\u91CD\u540D\u987B\u8865 step \u548C beat\u3002\u7701\u7565 goal \u548C stop \u65F6\u7528\u901A\u7528\u53EF\u89C1\u8303\u56F4\u63D0\u793A\u3002\u73B0\u573A\u9009\u4EBA\u7269 pov \u6216 view:narrator/external/global\u3002\u5168\u5C40\u89C6\u89D2\u5141\u8BB8\u5168\u573A\u7247\u6BB5\uFF0C\u987B\u7531\u4F5C\u8005\u6307\u5B9A\u3002\u6309\u89C6\u89D2\u9009 picks\uFF0C\u6216\u9009\u5DF2\u9001\u8FBE\u672C\u4EBA\u7684 reports\uFF0Cshow \u53EA\u8865\u6B63\u9762\u8981\u6C42\u3002\u7F3A\u7701\u65F6\u523B\u53D6\u6700\u540E\u6765\u6E90\u3002\u4E8B\u540E\u8F6C\u8FF0\u53E6\u7ED9 tellingAt\uFF0C\u4E0D\u80FD\u628A\u8BC1\u8BCD\u5199\u6210\u4EB2\u5386\u3002requires \u6307\u672C\u4F5C\u524D\u573A\u5B9E\u9645\u62AB\u9732\u3002\u5F71\u89C6\u53EF\u9009 spec={speech?:"silent"|"dialogue",cues?:[\u6307\u5B9A\u52A8\u4F5C]\uFF0C\u5206\u955C\u53E6\u53EF\u586B seconds\u3001fps\u3001keyPoses:true}\u3002',
      (p, { op, ...item }, version3, ctx) => arrange(p, item, version3, ctx)
    ),
    "work.bind": operation(
      external_exports.object({ op: external_exports.literal("work.bind"), unit: id, event: id }).strict(),
      "work.bind(unit,event) \u4EC5\u7528\u4E8E\u65E7\u624B\u7A3F\u3002\u5148\u6309\u539F\u4E8B\u4EF6\u7528 beat.put \u7684 sources \u548C scene \u6216 work.plan \u5EFA\u597D\u4E3B\u624B\u7A3F\u7F16\u6392\uFF0C\u518D\u7528\u539F\u4E8B\u4EF6 ID \u5173\u8054\u8BE5\u573A\u8FDE\u7EED\u7684\u5168\u90E8\u539F\u6BB5\u843D\u3002\u4FDD\u7559\u539F\u6587\u3001\u987A\u5E8F\u3001\u6BB5\u53F7\u548C\u7248\u672C\uFF0C\u4E0D\u91CD\u6F14\u4E8B\u4EF6\u3002",
      (p, c, version3, ctx) => {
        const { work: work2, unit: unit2 } = unitById(p, "main", c.unit);
        if (unit2.version === version3) pinSelection(unit2, ctx.script());
        const source = material(work2, unit2, ctx.script(), p.horizon);
        const pages = bindingIndex(p, work2)(unit2, c.event, source.anchor);
        if (unit2.result) {
          if (unit2.result.version !== version3 && unit2.result.basis === ctx.digest(source.basis) && unit2.result.pages?.length === pages.length && pages.every(
            (page, i) => unit2.result.pages[i] === page.id && unit2.result.pageVersions?.[i] === page.version
          ))
            return;
          throw Error("\u53EA\u80FD\u628A\u65E7\u6B63\u6587\u5173\u8054\u5230\u5C1A\u672A\u5199\u7A3F\u7684\u4E3B\u624B\u7A3F\u5C0F\u8BF4\u573A\u6B21\uFF0C\u5DF2\u6709\u7ED1\u5B9A\u8BF7\u6838\u5BF9\u7248\u672C\u4E0E\u539F\u6BB5");
        }
        unit2.result = {
          version: version3,
          basis: ctx.digest(source.basis),
          ...source.basis.beats.some((b) => b.history) && {
            sources: source.basis.beats.map(({ id: id2, version: version4 }) => ({ beat: id2, version: version4 }))
          },
          styleVersion: work2.style?.version,
          pages: pages.map((page) => page.id),
          pageVersions: pages.map((page) => page.version)
        };
      }
    ),
    "work.write": operation(
      external_exports.object({
        op: external_exports.literal("work.write"),
        work: id.optional(),
        unit: id,
        chapter: id.optional(),
        paragraphs: paragraphs.optional(),
        append: external_exports.literal(true).optional(),
        replaceShot: slate.optional(),
        draft: external_exports.literal(true).optional(),
        uses: useInputs.optional(),
        output: external_exports.unknown().optional(),
        disclosed: external_exports.array(external_exports.number().int().nonnegative()).max(8).optional()
      }).strict().refine(
        (c) => !c.draft || !!c.paragraphs || c.output !== void 0,
        "draft \u4EC5\u7528\u4E8E\u5199\u7A3F\uFF0C\u5355\u72EC\u786E\u8BA4\u62AB\u9732\u4F1A\u4FDD\u7559\u539F\u7A3F\u9636\u6BB5"
      ).refine((c) => !(c.append && c.replaceShot), "\u4E0D\u80FD\u540C\u65F6\u8FFD\u52A0\u6B63\u6587\u548C\u66FF\u6362\u5355\u955C").refine(
        (c) => c.paragraphs !== void 0 !== (c.output !== void 0) || c.paragraphs === void 0 && c.output === void 0 && (c.disclosed !== void 0 || c.uses !== void 0) && !c.chapter || !!c.chapter && c.paragraphs === void 0 && c.output === void 0 && c.disclosed === void 0 && c.uses === void 0 && !c.append && !c.replaceShot,
        "\u4EC5\u586B\u5199 paragraphs \u6216 output\u3002\u5DF2\u6709\u6210\u7A3F\u53EF\u5355\u72EC\u66F4\u65B0 disclosed \u6216 uses\uFF0C\u4E3B\u624B\u7A3F\u53EF\u5355\u72EC\u6539 chapter"
      ),
      'work.write(unit,work?,paragraphs?,chapter?,append?,output?,disclosed?,uses?,replaceShot?,draft?) \u5C0F\u8BF4\u7ED9\u5B8C\u6574\u6BB5\u843D\u6570\u7EC4\u3002\u4E3B\u624B\u7A3F\u5F00\u65B0\u7AE0\u7ED9\u4E0D\u540C\u7684 chapter\uFF0C\u7701\u7565\u63A5\u4E0A\u7AE0\u3002\u5DF2\u6709\u573A\u6B21\u53EA\u6539\u6574\u573A\u7AE0\u540D\u53EF\u5355\u4F20 unit \u548C chapter\uFF0C\u4FDD\u7559\u6B63\u6587\u548C\u5F15\u6587\u3002\u9636\u6BB5\u7A3F\u53EF\u8BBE draft:true\uFF0C\u8FFD\u52A0\u3001\u6362\u955C\u548C\u5355\u72EC\u786E\u8BA4\u62AB\u9732\u5747\u4FDD\u7559\u539F\u9636\u6BB5\u3002\u4EC5\u7ED9\u4E3B\u624B\u7A3F\u672C\u573A\u8FFD\u52A0\u7528 append:true\u3002\u5176\u4ED6\u5A92\u4ECB\u6309 world_read({scene:{work,unit},draft}) \u7ED9 output\u3002\u5355\u955C\u4F20 replaceShot:\u955C\u53F7 \u548C output:[\u5B8C\u6574\u540C\u53F7\u955C\u5934]\u3002disclosed \u6309\u7B80\u62A5 reports \u4E0B\u6807\u4ECE 0 \u8BA1\u3002uses:[{pick:0,row:1,quote:"\u6210\u7A3F\u539F\u53E5",shot?:\u955C\u53F7}] \u6309 picks \u4ECE 0 \u8BA1\uFF0C\u6BB5\u3001\u884C\u6216\u683C\u4ECE 1 \u8BA1\uFF0C\u5206\u955C\u53E6\u7ED9\u955C\u53F7\u3002\u552F\u4E00\u53D6\u6750\u53EF\u7701 pick\uFF0C\u539F\u53E5\u4EC5\u5728\u4E00\u884C\u51FA\u73B0\u53EF\u7701 row\u3002\u4E8C\u8005\u5747\u552F\u4E00\u65F6\u7528 uses:["\u6210\u7A3F\u539F\u53E5"]\u3002\u53EA\u8BB0\u5B9E\u9645\u4F7F\u7528\uFF0C\u7F3A\u7701\u4E0D\u62AB\u9732\u3002\u53EF\u5355\u72EC\u66F4\u65B0 disclosed \u6216 uses\u3002',
      (p, c, version3, ctx) => {
        const { work: work2, unit: unit2 } = unitById(p, c.work ?? "main", c.unit);
        const adapter = ctx.registry.workModule(work2.module, work2.moduleVersion);
        if (!adapter.prose && (c.chapter || c.paragraphs)) throw Error("\u6B64\u5A92\u4ECB\u8BF7\u6309\u4F5C\u54C1\u683C\u5F0F\u63D0\u4F9B output");
        if (work2.id !== "main" && c.chapter) throw Error("chapter \u4EC5\u7528\u4E8E\u4E3B\u624B\u7A3F");
        if (c.chapter && !c.paragraphs && c.output === void 0) {
          if (!unit2.result?.pages?.length) throw Error("\u672C\u573A\u5C1A\u65E0\u6B63\u6587\uFF0C\u5199\u7A3F\u65F6\u8BF7\u540C\u65F6\u7ED9 paragraphs \u548C chapter");
          const pages2 = new Set(unit2.result.pages);
          for (const page of p.passages) if (pages2.has(page.id)) page.chapter = c.chapter;
          return;
        }
        if (unit2.version === version3) pinSelection(unit2, ctx.script());
        const source = material(work2, unit2, ctx.script(), p.horizon);
        if (c.disclosed?.some((i) => !unit2.reports?.[i])) throw Error("\u62AB\u9732\u5E8F\u53F7\u987B\u5BF9\u5E94\u7B80\u62A5 reports \u4E2D\u7684\u6D88\u606F");
        const basis = ctx.digest(source.basis);
        if (c.append) {
          if (work2.id !== "main" || !c.paragraphs || c.disclosed)
            throw Error("\u8FFD\u52A0\u4EC5\u9002\u7528\u4E8E\u4E3B\u624B\u7A3F\uFF0C\u4F20 unit\u3001paragraphs \u548C\u53EF\u9009 chapter");
          if (unit2.result && (unit2.result.basis !== basis || !matchesPages(unit2, new Map(p.passages.map((page) => [page.id, page.version])))))
            throw Error("\u539F\u573A\u6B21\u6216\u6BB5\u843D\u5DF2\u53D8\uFF0C\u8BF7\u5148\u6838\u5BF9\u6574\u573A\u518D\u8FFD\u52A0\u6B63\u6587");
        }
        if (c.replaceShot && (work2.module !== "storyboard" || work2.moduleVersion !== "2" || !c.output || !unit2.result?.blocks || unit2.result.basis !== basis))
          throw Error("\u4EC5\u53EF\u66FF\u6362\u4F9D\u636E\u672A\u53D8\u7684\u65B0\u7248\u5206\u955C\uFF0C\u8BF7\u5148\u6838\u5BF9\u672C\u573A\u548C\u539F\u955C\u53F7");
        if (!c.paragraphs && c.output === void 0) {
          if (!unit2.result || unit2.result.basis !== basis)
            throw Error("\u8BF7\u5148\u6309\u5F53\u524D\u5267\u672C\u548C\u7F16\u6392\u6838\u5BF9\u6210\u7A3F\uFF0C\u518D\u786E\u8BA4\u62AB\u9732");
          const versions2 = new Map(p.passages.map((page) => [page.id, page.version]));
          const current2 = matchesPages(unit2, versions2);
          if (!current2) delete unit2.result.notes;
          const stillUsed = current2 || !unit2.result.uses ? unit2.result.uses : usageEvidence(p, work2, unit2).filter((e) => e.located && !e.expired).map((e) => e.link);
          const links2 = c.uses ? resolveUses(c.uses, work2.id, unit2, readableBlocks(p, work2, unit2)) : stillUsed;
          unit2.result = {
            ...unit2.result,
            version: version3,
            disclosed: c.disclosed ?? (current2 ? unit2.result.disclosed : void 0),
            uses: links2,
            evidence: links2?.length && unit2.picks ? { plan: unit2.version, picks: unit2.picks } : void 0,
            pageVersions: unit2.result.pages?.map((id2) => versions2.get(id2))
          };
          return;
        }
        const scene2 = visibleScene(p, work2, unit2, source);
        let content = blocks.parse(adapter.output.parse(c.paragraphs ?? c.output));
        if (c.replaceShot) {
          const rows2 = unit2.result.blocks;
          if (content.length !== 1 || content[0].shot?.id !== c.replaceShot || rows2.filter((b) => b.shot?.id === c.replaceShot).length !== 1)
            throw Error("\u66FF\u6362\u5355\u955C\u9700\u8981\u552F\u4E00\u7684\u539F\u955C\u53F7\uFF0Coutput \u53EA\u7ED9\u4E00\u6761\u540C\u53F7\u7684\u5B8C\u6574\u955C\u5934");
          const replacement = content[0];
          content = rows2.map(
            (b) => b.shot?.id === c.replaceShot ? { ...replacement, covers: replacement.covers ?? b.covers } : b
          );
        }
        if (content.some((b) => placeholder(b.text)) && ["novel", "comic"].includes(work2.module))
          throw Error("\u8BF7\u5199\u51FA\u5B9E\u9645\u5185\u5BB9\uFF0C\u4E0D\u8981\u63D0\u4EA4\u5360\u4F4D\u6587\u5B57");
        if (adapter.prose && content.some((b) => b.caption || b.seconds || b.part || b.shot || b.covers))
          throw Error("\u5C0F\u8BF4\u6A21\u5757\u987B\u8FD4\u56DE\u7EAF\u6587\u5B57\u6BB5\u843D");
        const bound = new Set(unit2.result?.pages);
        const original2 = p.passages.filter((t) => bound.has(t.id));
        if (c.append) {
          if (original2.length + content.length > 100) throw Error("\u6BCF\u573A\u81F3\u591A 100 \u6BB5\uFF0C\u8BF7\u53E6\u884C\u7F16\u6392\u65B0\u573A\u6B21");
          content = [...original2.map(({ text: text3 }) => ({ text: text3 })), ...content];
        }
        const notes = adapter.review?.(scene2, structuredClone(content));
        const links = c.uses ? resolveUses(c.uses, work2.id, unit2, content) : c.replaceShot || c.append ? unit2.result?.uses : void 0;
        const result2 = {
          version: version3,
          basis,
          ...source.basis.beats.some((b) => b.history) && {
            sources: source.basis.beats.map(({ id: id2, version: version4 }) => ({ beat: id2, version: version4 }))
          },
          uses: links,
          evidence: links?.length && unit2.picks ? { plan: unit2.version, picks: unit2.picks } : void 0,
          styleVersion: work2.style?.version,
          disclosed: c.disclosed ?? (c.replaceShot || c.append ? unit2.result?.disclosed : void 0),
          ...keepDraft(unit2, c) && { draft: true },
          ...notes?.length && { notes }
        };
        if (work2.id !== "main") {
          unit2.result = { ...result2, blocks: content };
          return;
        }
        let position2 = original2.length ? p.passages.indexOf(original2[0]) : p.passages.length;
        if (original2.some((t, i) => p.passages[position2 + i] !== t)) throw Error("\u8FD9\u573A\u7684\u6B63\u6587\u5DF2\u62C6\u5F00\uFF0C\u8BF7\u6309\u6BB5\u6539\u5199");
        if (!original2.length) {
          const next = work2.units.slice(work2.units.indexOf(unit2) + 1).find((u) => u.result?.pages);
          if (next) position2 = p.passages.findIndex((t) => t.id === next.result.pages[0]);
        }
        const used = new Set(p.passages.filter((t) => !bound.has(t.id)).map((t) => t.id));
        const { anchor: anchor2 } = source;
        const pages = content.map((b, i) => {
          const old = original2[i];
          if (old && c.append) {
            used.add(old.id);
            return old;
          }
          const pageId = old?.id ?? mainPageId(unit2.id, i + 1, ctx.digest);
          if (used.has(pageId)) throw Error("\u6BB5\u843D ID \u51B2\u7A81\uFF0C\u8BF7\u66F4\u6362\u7F16\u6392\u7F16\u53F7 " + pageId);
          used.add(pageId);
          return {
            id: pageId,
            chapter: c.chapter ?? old?.chapter ?? (position2 === 0 && p.passages.length ? p.passages[0].chapter : continuationTitle(p.passages.slice(0, position2))),
            version: old?.text === b.text ? old.version : version3,
            text: b.text,
            event: anchor2.id,
            ...anchor2.status !== "success" && { outcome: anchor2.status },
            reveals: old?.reveals ?? []
          };
        });
        p.passages.splice(position2, original2.length, ...pages);
        unit2.result = { ...result2, pages: pages.map((t) => t.id), pageVersions: pages.map((t) => t.version) };
      }
    )
  };

  // src/plugins/script.ts
  var putBeat = beat.omit({ version: true, sources: true }).extend({
    op: external_exports.literal("beat.put"),
    sources: sources.optional(),
    attempt: schema.shape.actions.element.optional(),
    scene: scene.optional()
  }).refine((c) => !!c.attempt !== !!c.sources, "\u65B0\u884C\u52A8\u7528 attempt\uFF0C\u5DF2\u6709\u884C\u52A8\u7528 sources\uFF0C\u4E8C\u9009\u4E00");
  var nonempty = (value3) => Object.keys(value3).length > 0;
  var headerPatch = history.options[0].omit({ kind: true, format: true, steps: true, stage: true }).partial().refine(nonempty, "\u8BF7\u7ED9\u51FA\u8981\u4FEE\u6539\u7684\u573A\u5934\u5B57\u6BB5");
  var beatPatch = beat.omit({ id: true, version: true, sources: true, history: true }).partial().extend({ history: headerPatch.optional() }).refine(nonempty, "\u8BF7\u7ED9\u51FA\u8981\u4FEE\u6539\u7684\u8282\u70B9\u5B57\u6BB5");
  var stepPatch = historyStep.innerType().omit({ id: true }).partial().refine(nonempty, "\u8BF7\u7ED9\u51FA\u8981\u4FEE\u6539\u7684\u6B65\u9AA4\u5B57\u6BB5");
  function checkIntent(item) {
    if ([item.intent, item.choice, item.stakes, ...item.story ? [item.story] : []].some(placeholder))
      throw Error("\u8BF7\u5199\u51FA\u5267\u60C5\u4EBA\u7269\u7684\u76EE\u6807\u3001\u9009\u62E9\u548C\u4EE3\u4EF7\uFF0C\u4E0D\u80FD\u53EA\u5199\u5360\u4F4D\u6587\u5B57");
  }
  function editable(p, input, ctx) {
    const b = p.beats?.find((b2) => b2.id === input.id);
    if (!b || (ctx?.stepVersions.get(b) ?? b.version) !== input.version)
      throw Error("\u627E\u4E0D\u5230\u5BF9\u5E94\u73B0\u573A\u6216\u7248\u672C\u5DF2\u53D8\uFF0C\u8BF7\u5148\u7528 script:true,beat \u8BFB\u53D6\u6700\u65B0 version");
    ctx?.stepVersions.set(b, input.version);
    return b;
  }
  var script = {
    id: "script",
    appliesTo: (v) => !!v.project.beats?.length || !!v.project.works?.length,
    commands: {
      "beat.put": operation(
        putBeat,
        'beat.put(id,threads:[\u767B\u8BB0\u7EBFID\u6216\u201C\u6B63\u6587\u201D],intent,choice,stakes,story?,history?,attempt?|sources?,title?,place?,cast?:[{ref,role}],trigger?,turn?:{before,evidence,after},scene?) \u6574\u4F53\u66FF\u6362\u3002\u65B0\u884C\u52A8 attempt={id,at,actor,needs?,sets?,messages?,onFailure?}\uFF0C\u5DF2\u6709\u7528 sources:["event:\u4E8B\u4EF6ID"]\u3002\u540C\u6279 advance\u3002\u65B0\u573A\u53EF\u7528 steps \u7B80\u5199\u6216\u7ED9\u5B8C\u6574 history\uFF0C\u4E00\u573A\u5185\u6309\u52A8\u4F5C\u548C\u56DE\u5E94\u5206\u6B65\uFF0C\u52FF\u6309\u53E5\u62C6\u8282\u70B9\u3002\u5DF2\u767B\u8BB0\u9053\u5177\u6216\u5BF9\u8C61\u7528\u6B65\u9AA4 links:[{ref,role,keys?}] \u5173\u8054\uFF0Ckeys \u4E3A\u53EF\u9009\u5F85\u6838\u5BF9\u4E8B\u5B9E\u952E\u6570\u7EC4\uFF0C\u4EC5\u63D0\u793A\uFF0C\u573A\u5730\u7528 place\uFF0C\u5728\u573A\u4EBA\u7269 ID \u586B present\uFF0C\u6574\u573A\u89D2\u8272\u5206\u5DE5\u7528 cast\u3002\u6B65\u9AA4 kind \u4E3A action\u3001dialogue\u3001sound \u6216 environment\uFF0C\u52A8\u4F5C\u548C\u5BF9\u767D\u7ED9 actor\uFF0C\u53F0\u8BCD\u7ED9\u539F\u8BDD\u3002environment \u53EA\u653E\u5149\u7EBF\u3001\u5929\u6C14\u548C\u5E03\u666F\uFF0Csound \u53EA\u653E\u975E\u8BED\u8A00\u58F0\u54CD\u3002\u4EBA\u7269\u51FA\u5165\u3001\u52A8\u4F5C\u3001\u6C89\u9ED8\u53CD\u5E94\u3001\u4EA4\u6D41\u5206\u522B\u62C6\u6210 action \u6216 dialogue\uFF0C\u4E0D\u8981\u85CF\u5728\u73AF\u5883\u6216\u58F0\u97F3\u91CC\u3002\u6709\u591A\u6765\u6E90\u65F6\u6BCF\u6B65\u7ED9 source\u3002\u4F9D\u8D56\u7ED3\u679C\u65F6\u6838\u5BF9 outcome \u548C changes:[{key,from,to}]\u3001facts:[{key,equals}]\u3002\u53EF\u9009 facets \u7528 viewer \u548C via:sight/hearing/touch/smell/taste\uFF0C\u6216 scope:narrator/external/global\u3002\u9010\u5B57\u539F\u8BDD\u53EA\u5728 facets \u6570\u7EC4\u6BCF\u4E2A\u7247\u6BB5\u5185\u6807 verbatim:true\uFF0C\u6B65\u9AA4\u672C\u8EAB\u4E0D\u586B\u3002\u4EBA\u7269\u9010\u5B57\u542C\u89C9\u7247\u6BB5\u53EF\u7ED9 spokenBy:pov\uFF08\u672C\u4EBA\u8BF4\uFF09\u6216 other\uFF08\u522B\u4EBA\u8BF4\uFF0C\u4E0D\u542B\u8EAB\u4EFD\uFF09\u3002\u7247\u6BB5\u53EF\u53E6\u7ED9 pace:linger\uFF08\u505C\u7559\uFF09\u6216 brief\uFF08\u7565\u5199\uFF09\uFF0Ctransition:continue\uFF08\u63A5\u7EED\uFF09\u3001cut\uFF08\u8DF3\u5207\uFF09\u6216 return\uFF08\u56DE\u5230\u6B64\u7EBF\uFF09\uFF0C\u4EC5\u5F71\u54CD\u53D6\u7528\u8BE5\u7247\u6BB5\u7684\u5199\u6CD5\u3002\u7B80\u8BB0\u7528 history:{format:1,kind:"note",text}\uFF0C\u9636\u6BB5\u7A3F\u53E6\u6807 stage:"draft"\u3002\u7F16\u6392\u53E6\u52A0 scene\uFF0C\u540C work.plan\u3002',
        (p, { op, attempt, sources: sources2, scene: plan3, ...item }, version3, ctx) => {
          checkIntent(item);
          if (attempt) {
            if (p.actions.some((a) => a.id === attempt.id))
              throw Error("\u5DF2\u6709\u884C\u52A8\u8BF7\u7528 sources \u5F15\u7528\uFF0C\u4FEE\u6539\u539F\u884C\u52A8\u7528 event.put");
            if (!attempt.actor && !(item.trigger && (item.cast?.length || item.history?.kind === "scene")))
              throw Error("\u884C\u52A8\u8BF7\u7ED9 actor\uFF0C\u5916\u529B\u4E8B\u4EF6\u8BF7\u5199 trigger \u548C\u53D7\u5F71\u54CD\u7684 cast");
            p.actions.push(attempt);
          }
          const next = beat.parse({ ...item, version: version3, sources: sources2 ?? ["event:" + attempt.id] });
          const old = p.beats?.find((b) => b.id === item.id);
          if (old?.history && !next.history)
            throw Error("\u5DF2\u6709\u5386\u53F2\u6B63\u6587\u4E0D\u53EF\u7701\u7565\u3002\u5C40\u90E8\u4FEE\u6539\u7528 beat.step\uFF0C\u6574\u4F53\u4FEE\u6539\u8BF7\u4FDD\u7559 history");
          if (!old || JSON.stringify({ ...old, version: version3 }) !== JSON.stringify(next))
            put(p.beats ??= [], next, byId);
          if (p.scriptDecisions)
            p.scriptDecisions = p.scriptDecisions.filter((d) => !next.sources.includes("event:" + d.event));
          if (plan3) arrange(p, { ...plan3, unit: plan3.unit ?? item.id, beats: [item.id] }, version3, ctx);
        }
      ),
      "script.defer": operation(
        scriptDecision.extend({ op: external_exports.literal("script.defer") }),
        "script.defer(event,status,reason) \u53EA\u6309\u4F5C\u8005\u8981\u6C42\u6807\u6CE8\u7F3A\u5C11\u8282\u70B9\u7684\u4E8B\u4EF6\uFF0Cdeferred \u6682\u7F13\u3001uncertain \u5B58\u7591\u3001archived \u5F52\u6863\u3002\u8865\u5EFA\u5B9E\u9645\u8282\u70B9\u540E\u81EA\u52A8\u6E05\u9664\u3002",
        (p, { op, ...decision }) => put(p.scriptDecisions ??= [], decision, (x) => x.event)
      ),
      "beat.patch": operation(
        external_exports.object({ op: external_exports.literal("beat.patch"), id, version: id, changes: beatPatch }).strict(),
        "beat.patch(id,version,changes) \u5C40\u90E8\u4FEE\u6539\u6807\u9898\u3001\u4EBA\u7269\u610F\u56FE\u3001\u9009\u62E9\u3001\u4EE3\u4EF7\u3001\u6545\u4E8B\u7EBF\u6216 history \u7684\u573A\u5934\u3001\u5728\u573A\u8005\u548C\u8D77\u6B62\u72B6\u6001\u7B49\u3002\u6570\u7EC4\u6574\u9879\u66FF\u6362\u3002\u52A8\u4F5C\u6216\u5BF9\u767D\u7528 beat.step\u3002\u4E8B\u4EF6\u4F9D\u636E\u4FDD\u6301\u4E0D\u53D8\u3002",
        (p, c, version3, ctx) => {
          const b = editable(p, c, ctx);
          const { history: header, ...fields5 } = c.changes;
          if (header && b.history?.kind !== "scene") throw Error("\u53EA\u6709\u73B0\u573A\u53EF\u4FEE\u6539\u573A\u5934\uFF0C\u8BF7\u6838\u5BF9 history.kind");
          const next = beat.parse({ ...b, ...fields5, ...header && { history: { ...b.history, ...header } } });
          checkIntent(next);
          if (JSON.stringify(b) !== JSON.stringify(next)) Object.assign(b, next, { version: version3 });
        }
      ),
      "beat.step": operation(
        external_exports.object({
          op: external_exports.literal("beat.step"),
          id,
          version: id,
          step: id,
          replace: historyStep.optional(),
          changes: stepPatch.optional(),
          remove: external_exports.literal(true).optional(),
          before: id.optional()
        }).strict().refine(
          (c) => [c.replace, c.changes, c.remove].filter(Boolean).length === 1 && (!c.remove || !c.before),
          "\u6307\u5B9A changes\u3001replace \u6216 remove:true \u4E4B\u4E00"
        ),
        'beat.step(id,version,step,changes?|replace?|remove?,before?) \u540C\u6279\u4FEE\u6539\u7528\u540C\u4E00\u6279\u524D\u8282\u70B9\u7248\u672C\u3002\u53EA\u6539\u4E00\u53E5\u7528 changes:{text:"\u65B0\u53E5"}\uFF0C\u4FDD\u7559\u5176\u4F59\u5B57\u6BB5\u3002\u6570\u7EC4\u6574\u9879\u66FF\u6362\u3002replace \u7ED9\u76F8\u540C ID \u7684\u5B8C\u6574\u6B65\u9AA4\uFF0C\u65B0\u589E\u53EF\u7528 before \u63D2\u5165\u3002\u5220\u9664\u7528 remove:true\uFF0C\u5148\u6E05\u7406\u4F5C\u54C1\u5F15\u7528\u3002',
        (p, c, version3, ctx) => {
          const b = editable(p, c, ctx);
          if (b.history?.kind !== "scene") throw Error("\u627E\u4E0D\u5230\u5BF9\u5E94\u73B0\u573A\uFF0C\u8BF7\u6838\u5BF9 history.kind");
          const steps = b.history.steps ??= [];
          const i = steps.findIndex((s) => s.id === c.step);
          const initial = JSON.stringify(steps);
          if (c.replace && c.replace.id !== c.step) throw Error("\u8BF7\u4FDD\u7559\u6B65\u9AA4 ID " + c.step);
          if (c.remove && i < 0) throw Error("\u5F85\u5220\u9664\u6B65\u9AA4\u4E0D\u5B58\u5728 " + c.step);
          if (c.changes && i < 0) throw Error("\u5F85\u4FEE\u6539\u6B65\u9AA4\u4E0D\u5B58\u5728 " + c.step);
          const next = c.changes ? historyStep.parse({ ...steps[i], ...c.changes }) : c.replace;
          if (i >= 0) steps.splice(i, 1);
          if (next) {
            const pos = c.before ? steps.findIndex((s) => s.id === c.before) : i >= 0 ? i : steps.length;
            if (pos < 0) throw Error("\u8BF7\u6838\u5BF9\u63D2\u5165\u4F4D\u7F6E before");
            steps.splice(pos, 0, next);
          }
          if (initial !== JSON.stringify(steps)) b.version = version3;
        }
      ),
      ...workCommands
    },
    checks: {
      "history.delivery": condition(
        external_exports.object({ kind: external_exports.literal("history.delivery"), beats: external_exports.array(id).min(1).max(100) }).strict(),
        "history.delivery(beats:[\u8282\u70B9ID]) \u6838\u5BF9\u8FD9\u4E9B\u8282\u70B9\u6709\u5B8C\u6574\u73B0\u573A\u4E0E\u7B26\u5408\u88C1\u51B3\u7684\u7ECF\u8FC7\u3002\u7B80\u8BB0\u3001\u9636\u6BB5\u7A3F\u548C\u65E7\u683C\u5F0F\u5747\u4E0D\u80FD\u66FF\u4EE3\u3002",
        (v, c) => {
          const index = scriptIndex(v);
          for (const id2 of c.beats) {
            const b = index.beats.get(id2);
            if (!b || b.history?.kind !== "scene" || b.history.stage)
              return { ok: false, reason: id2 + " \xB7 \u9700\u8981\u5B8C\u6574\u73B0\u573A history\uFF0C\u4E0D\u80FD\u7528\u7B80\u8BB0\u3001\u65E7\u8282\u70B9\u6216\u9636\u6BB5\u7A3F\u4EE3\u66FF" };
            const reason = historyGaps(b, index)[0];
            if (reason) return { ok: false, reason: id2 + " \xB7 " + reason };
          }
          return { ok: true };
        }
      ),
      "work.delivery": condition(
        external_exports.object({
          kind: external_exports.literal("work.delivery"),
          work: id.optional(),
          module: id.optional(),
          units: external_exports.array(id).min(1).max(100).refine((v) => new Set(v).size === v.length, "\u573A\u6B21\u91CD\u590D").optional(),
          count: external_exports.number().int().min(1).max(5e3).optional(),
          seconds: external_exports.number().finite().positive().max(18e8).optional(),
          fps: external_exports.number().int().min(1).max(240).optional(),
          speech: external_exports.enum(["silent", "dialogue"]).optional(),
          keyPoses: external_exports.boolean().optional(),
          stage: external_exports.enum(["draft", "complete"]).optional()
        }).strict().refine(
          (c) => !!c.work || c.stage !== "draft" && (c.module === "screenplay" || c.module === "storyboard"),
          "\u8BF7\u6307\u5B9A\u4F5C\u54C1 work \u6216\u5F85\u5EFA\u7684\u5F71\u89C6\u5A92\u4ECB module"
        ),
        'work.delivery(work,module?,units?,count?,seconds?,fps?,speech?,keyPoses?,stage?) \u9ED8\u8BA4\u9A8C\u5168\u4F5C\uFF0C\u90E8\u5206\u4EA4\u4ED8\u5217 units\uFF1Bcount \u4E3A\u573A\u6570\uFF0Cseconds \u4E3A\u5408\u8BA1\u79D2\u6570\uFF0Cspeech \u4E3A\u6BCF\u573A silent \u6216 dialogue\u3002\u53EA\u6709\u4F5C\u8005\u660E\u786E\u8981\u9636\u6BB5\u8349\u7A3F\u624D\u7528 stage:"draft"\u3002',
        (v, c) => {
          const work2 = v.project.works?.find((w) => w.id === c.work);
          if (!c.work)
            return {
              ok: false,
              reason: "\u672C\u7A3F\u8FD8\u7F3A" + (c.module === "screenplay" ? "\u5F71\u89C6\u5267\u672C" : "\u5206\u955C") + "\uFF0C\u8BF7\u7528 work.profile \u6307\u5B9A\u5A92\u4ECB\uFF0C\u5728\u540C\u4E00\u8349\u7A3F\u7EE7\u7EED\u7F16\u6392\u548C\u5199\u7A3F\u3002"
            };
          if (!work2) return { ok: false, reason: "\u8FD8\u6CA1\u6709\u6307\u5B9A\u4F5C\u54C1\uFF0C\u8BF7\u5148\u5EFA\u7ACB\u4F5C\u54C1\u548C\u7F16\u6392" };
          const { complete, draftReady, total, written, ready, seconds, issues } = assessDelivery(work2, c);
          const draft2 = c.stage === "draft";
          return {
            ok: draft2 ? draftReady : complete,
            stage: draft2 ? "draft" : "complete",
            total,
            written,
            ready,
            seconds,
            ...!complete && { reason: issues[0].reason, issues: issues.slice(0, 6) }
          };
        }
      ),
      "thread.change": condition(
        external_exports.object({
          kind: external_exports.literal("thread.change"),
          thread: id,
          after: schema.shape.horizon,
          key: id.optional(),
          used: external_exports.boolean().optional()
        }).strict(),
        "thread.change(thread,after,key?,used?) \u6307\u5B9A\u767B\u8BB0\u7EBF\u5728 Tafter \u4E4B\u540E\u6709\u5B9E\u9645\u53D8\u5316\uFF0C\u53EF\u9650\u5B9A\u53D8\u5316\u952E\u6216\u8981\u6C42\u6709\u540E\u7EED\u5F71\u54CD\u3002\u7EAF\u53D9\u4E8B\u5224\u65AD\u53E6\u7531\u4F5C\u8005\u6838\u5BF9\u3002",
        (v, c) => {
          const tracks = storyTracks(v);
          const index = eventEvidence(v);
          for (const e of v.events) {
            if (!tracks.linked(e).includes(c.thread)) continue;
            const proof = index.get(e.id);
            const change = proof?.changes.find(
              (d, i) => d.at > c.after && (!c.key || d.key === c.key) && (!c.used || proof.uses.some((u) => u.changeIndices.includes(i)))
            );
            if (change) return { ok: true, source: e.id, change };
          }
          return { ok: false, reason: "\u5C1A\u672A\u627E\u5230\u6307\u5B9A\u7EBF\u7684\u6709\u6548\u53D8\u5316\u3002\u6838\u5BF9\u539F\u72B6\u6001\u3001\u5931\u8D25\u540E\u679C\u3001\u6D88\u606F\u9001\u8FBE\u4E0E\u540E\u7EED\u9009\u62E9\u3002" };
        }
      )
    },
    nodes: ["beat", "work"],
    removals: {
      beat: (p, id2) => removeById(p.beats ?? [], id2),
      work: (p, id2) => {
        if (id2 === "main") throw Error("\u8BF7\u4FDD\u7559\u4E3B\u624B\u7A3F");
        removeById(p.works ?? [], id2);
      }
    },
    entityLinks(p, link) {
      for (const b of p.beats ?? []) {
        const ref = "beat:" + b.id;
        for (const t of b.threads) if (t !== "\u6B63\u6587") link("thread", t, ref, "threads");
        if (b.place) link("location", b.place.slice(9), ref, "place");
        for (const c of b.cast ?? []) {
          const i = c.ref.indexOf(":");
          link(c.ref.slice(0, i), c.ref.slice(i + 1), ref, "cast \xB7 " + c.role);
        }
        for (const step of stepsOf(b)) {
          for (const { ref: target, role } of step.links ?? []) {
            const i = target.indexOf(":");
            link(target.slice(0, i), target.slice(i + 1), ref, "steps." + step.id + " \xB7 " + role);
          }
        }
        if (b.history?.kind === "scene")
          for (const who of b.history.present ?? []) link("character", who, ref, "history.present");
      }
      for (const w of p.works ?? []) {
        for (const u of w.units) if (u.pov) link("character", u.pov, "work:" + w.id, "pov \xB7 " + u.id);
        for (const s of w.style?.voices ?? []) link("character", s.actor, "work:" + w.id, "voices");
      }
    },
    graph(v, at, { add: add2, edge }) {
      if (!v.project.beats?.length && !v.project.works?.length) return;
      const index = scriptIndex(v, at);
      for (const b of index.beats.values()) {
        const detail = index.inspect(b);
        if (at < v.through && detail.evidence.some((e) => !index.events.has(e.id))) continue;
        const ref = add2(
          "beat",
          b.id,
          b.title ?? b.id,
          detail,
          storyText(b),
          Math.max(...detail.evidence.map((e) => e.at ?? 0)),
          detail.state
        );
        if (b.place) edge(ref, b.place, "place");
        for (const c of sceneParticipants(b)) edge(ref, c.ref, c.role);
        for (const t of b.threads) if (t !== "\u6B63\u6587") edge(ref, "thread:" + t, "storyline");
        for (const source of b.sources) {
          const id2 = sourceId(source), actor = index.events.get(id2)?.actor;
          edge(source, ref, "evidence", id2);
          if (actor) edge("character:" + actor, ref, "actor", id2);
        }
      }
      if (at !== v.through) return;
      for (const w of v.project.works ?? []) {
        const ref = add2("work", w.id, w.title, w, w.module + " \xB7 " + w.units.length + " \u573A");
        for (const u of w.units)
          for (const b of u.beats) {
            edge("beat:" + b, ref, "adaptation");
            for (const id2 of u.result?.pages ?? []) edge("beat:" + b, "passage:" + id2, "written");
          }
      }
    },
    context: ({ view: view2 }) => {
      const works = view2.project.works ?? [];
      const pending = works.reduce((n, w) => n + assessDelivery(w).remaining.length, 0);
      return [
        {
          priority: 96,
          text: "\u5267\u672C " + (view2.project.beats?.length ?? 0) + " \u8282\u70B9\uFF0C\u4F5C\u54C1 " + works.length + " \u90E8\uFF0C\u5F85\u5199 " + pending + ' \u573A\u3002\u6309\u7B80\u62A5\u6838\u5BF9\u672A\u51B3\u9009\u62E9\u4E0E\u6587\u98CE\u3002\u4EC5\u6539\u8868\u8FBE\u65F6\u590D\u7528\u5267\u672C\u3002\u64CD\u4F5C\u89C1 world_read({capabilities:["script"]})\u3002'
        }
      ];
    }
  };

  // src/plugins/film.ts
  var text2 = block.shape.text;
  var action2 = external_exports.object({ action: text2, covers: covers.optional() }).strict();
  var dialogue = speaker.extend({ line: text2, covers: covers.optional() });
  var sound = external_exports.object({ sound: text2, covers: covers.optional() }).strict();
  var script2 = heading.extend({
    place: text2,
    lines: external_exports.array(external_exports.union([action2, dialogue, sound])).min(1).max(98),
    end: text2
  });
  var screenplay = {
    id: "screenplay",
    version: "1",
    help: 'output={scene:"S01",setting:"\u5185\u666F"|"\u5916\u666F"|"\u5185\u5916\u666F",place,time,cast:[\u51FA\u573A\u540D],silent:boolean,lines:[{action}|{speaker,line,cue?}|{sound}],end}\u3002\u6309\u8868\u6F14\u987A\u5E8F\u6DF7\u6392\uFF0C\u6BCF\u6761\u53EF\u52A0 covers:[\u5BF9\u5E94 spec.cues \u7684\u4E0B\u6807\uFF0C\u4ECE 0 \u8D77]\u3002end \u662F\u6536\u5C3E\u753B\u9762\u6216\u5207\u70B9\u3002',
    prepare: () => "\u5199\u6210\u53EF\u6392\u7EC3\u7684\u4E00\u573A\u620F\u3002\u573A\u5934\u4EA4\u4EE3\u65F6\u7A7A\u3001\u51FA\u573A\u540D\u3002\u7528\u53EF\u89C1\u7684\u52A8\u4F5C\u3001\u505C\u987F\u3001\u76EE\u5149\u548C\u9053\u5177\u5199\u51FA\u89E6\u53D1\u3001\u9009\u62E9\u548C\u540E\u679C\u3002\u53F0\u8BCD\u9010\u53E5\u6807\u8BF4\u8BDD\u4EBA\uFF0C\u5FC5\u8981\u65F6\u5199\u8868\u6F14\u63D0\u793A\u3002\u65E0\u5BF9\u767D\u5199 silent:true\uFF0C\u4ECD\u5199\u52A8\u4F5C\u548C\u5FC5\u8981\u97F3\u6548\u3002\u5199\u6E05\u672B\u6001\u4F9B\u63A5\u620F\u3002\u4E0D\u8981\u628A\u5FC3\u7406\u6982\u62EC\u5F53\u52A8\u4F5C\u3002",
    output: script2.transform(
      ({ place: place2, lines: lines2, end, ...meta }) => [
        { text: place2, part: { type: "heading", ...meta } },
        ...lines2.map((row2) => {
          const { covers: covers2 } = row2;
          if ("action" in row2) return { text: row2.action, part: { type: "action" }, covers: covers2 };
          if ("sound" in row2) return { text: row2.sound, part: { type: "sound" }, covers: covers2 };
          return { text: row2.line, part: { type: "dialogue", speaker: row2.speaker, cue: row2.cue }, covers: covers2 };
        }),
        { text: end, part: { type: "end" } }
      ]
    ),
    export: filmMarkdown
  };
  var shot = shotPlan.extend({
    shot: text2,
    seconds: block.shape.seconds.unwrap(),
    sound: block.shape.caption.unwrap(),
    covers: covers.optional()
  });
  var shots = external_exports.array(shot).min(1).max(100).transform(
    (rows2) => rows2.map(({ shot: text3, seconds, sound: caption, covers: covers2, ...plan3 }) => ({
      text: text3,
      seconds,
      caption,
      covers: covers2,
      shot: plan3
    }))
  );
  var shootingBoard = {
    id: "storyboard",
    version: "2",
    help: 'output=[{id:"S01-010",framing:\u666F\u522B,camera:\u673A\u4F4D\u4E0E\u8FD0\u52A8,blocking:\u6784\u56FE\u4E0E\u8C03\u5EA6,shot:\u955C\u5185\u53EF\u89C1\u52A8\u4F5C,seconds:\u79D2\u6570,sound:\u58F0\u97F3\u6216\u9759\u97F3,cut:\u672B\u6001\u4E0E\u5207\u70B9,dialogue?:[{speaker,line,cue?}],poses?:[{frame:\u955C\u5185\u5E27\u53F7\u4ECE0\u8D77,pose}],covers?:[spec.cues \u4E0B\u6807\u4ECE0\u8D77]}]\uFF0C\u955C\u53F7\u5168\u4F5C\u552F\u4E00\u3002',
    prepare: () => "\u9010\u955C\u4EA4\u4EE3\u7A7A\u95F4\u3001\u89C6\u7EBF\u3001\u8D77\u6B62\u59FF\u6001\u548C\u9053\u5177\u63A5\u7EED\uFF0C\u6807\u660E\u5BF9\u767D\u4E0E\u540C\u6B65\u58F0\u3002\u5408\u8BA1\u79D2\u6570\uFF0C\u6309 spec.fps \u5BF9\u9F50\u6574\u5E27\uFF0C\u955C\u5185\u5E27\u53F7\u4E0D\u542B\u7ED3\u675F\u5E27\u3002\u9700\u5173\u952E\u59FF\u52BF\u65F6\u7ED9\u6BCF\u955C\u8D77\u52BF\u548C\u52A8\u4F5C\u53D8\u5316\u5E27\u3002\u68C0\u67E5\u4E0E\u524D\u540E\u955C\u7684\u8F74\u7EBF\u3001\u52A8\u4F5C\u548C\u58F0\u97F3\u662F\u5426\u63A5\u5F97\u4E0A\u3002",
    // Preserve old, short-form requests as readable drafts. A delivery check
    // distinguishes them from structured shots before submission or export.
    output: external_exports.union([shots, storyboard.output]),
    export: filmMarkdown
  };

  // src/plugins/responses.ts
  function signals(events, at, project2) {
    const visible = events.filter((e) => e.at <= at);
    const prior = /* @__PURE__ */ new Map();
    const uses2 = receiptUses(visible, at, project2);
    const actors = /* @__PURE__ */ new Map();
    for (const e of visible) {
      if (!e.actor || e.status !== "success") continue;
      actors.set(e.actor, e);
    }
    const receipts = visible.flatMap(
      (e) => e.messages.flatMap((m, index) => {
        const delivered = e.at + (m.delay ?? 0);
        return delivered <= at ? [{ e, m, index, delivered }] : [];
      })
    ).sort((a, b) => a.delivered - b.delivered);
    const rows2 = receipts.flatMap(({ e, m, index, delivered }) => {
      const changes = [];
      for (const [field4, value3] of Object.entries(m.believes ?? {})) {
        const id2 = JSON.stringify([m.to, field4]);
        const old = prior.get(id2);
        if (old && old.value !== value3)
          changes.push({ field: field4, from: old.value, to: value3, simultaneous: old.at === delivered });
        prior.set(id2, { value: value3, at: delivered });
      }
      if (!changes.length && !m.memory) return [];
      const basis = { source: e.id, via: m.via, delivered, index };
      const use = uses2(basis);
      const answered = use?.state === "answered" ? use.event.id : void 0;
      const last = actors.get(m.to);
      const state = use?.state ?? "open";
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
  function highlights(events, at, since = -1, project2) {
    const seen2 = /* @__PURE__ */ new Set();
    const items = [];
    for (const s of signals(events, at, project2)) {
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
    graph(view2, at, { add: add2, edge }) {
      for (const s of signals(view2.events, at, view2.project)) {
        const ref = add2("signal", s.id, s.actor + " \xB7 " + s.basis.via, s, s.summary, s.basis.delivered, s.state);
        edge("event:" + s.basis.source, ref, "delivered", s.basis.source);
        edge(ref, add2("character", s.actor), "recipient");
        if (s.answered) edge(ref, "event:" + s.answered, "response", s.answered);
      }
    },
    context: ({ view: view2 }) => {
      const leads = highlights(view2.events, view2.through, -1, view2.project);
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
    const actors = reportsByActor(view2.events, at, (m) => !!m.believes || !!m.memory?.attitude);
    const gaps = [];
    const relations = [];
    for (const [actor, reports] of actors) {
      for (const row2 of attitudes(reports)) relations.push({ actor, ...row2 });
      for (const [key3, info] of reportBeliefs(reports)) {
        const fact = facts2.get(key3);
        if (fact && fact.value !== info.value)
          gaps.push({
            actor,
            key: key3,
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
    graph(view2, at, { add: add2, edge }) {
      const { relations, gaps } = perspectives(view2, at);
      for (const r of relations) {
        const ref = add2(
          "attitude",
          JSON.stringify([r.actor, r.person, r.aspect]),
          r.actor + " \u5BF9 " + r.person + " \xB7 " + r.aspect,
          r,
          String(r.value),
          r.at
        );
        edge(add2("character", r.actor), ref, "feels");
        edge(ref, add2("character", r.person), "toward");
        edge("event:" + r.source, ref, "evidence", r.source);
      }
      for (const g of gaps) {
        const ref = add2(
          "gap",
          JSON.stringify([g.actor, g.key]),
          g.actor + " \xB7 " + g.key,
          g,
          "\u4EE5\u4E3A\u662F" + String(g.belief) + "\uFF0C\u5B9E\u9645\u662F" + String(g.truth)
        );
        edge(add2("character", g.actor), ref, "believes");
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

  // src/project/removal.ts
  function actionLinks(a, source, link) {
    const person = (id2, field4) => link("character", id2, source, field4);
    person(a.actor, "actor");
    if (a.duration && !a.fragment) link("thread", "\u884C\u52A8", source, "duration");
    for (const resource of a.uses ?? []) link("object", resource, source, "uses");
    function stateLinks(facts2, field4) {
      for (const [key3, value3] of Object.entries(facts2 ?? {})) {
        const path = field4 + "." + key3;
        if (key3.startsWith("\u4F4D\u7F6E/")) {
          person(key3.slice(3), path);
          if (typeof value3 === "string" && value3 !== "\u5728\u9014") link("location", value3, source, path);
        } else if (key3.startsWith("\u6301\u6709/")) {
          link("object", key3.slice(3), source, path);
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
    function messages2(items, prefix4) {
      items?.forEach((m, i) => {
        const path = prefix4 + "messages[" + i + "].";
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
    const link = (kind, id2, source, field4) => {
      if (id2 === void 0) return;
      const ref = kind + ":" + (kind === "thread" ? resolve2(id2) ?? id2 : id2);
      if (targets.has(ref)) blockers.push({ ref, source, field: field4 });
    };
    for (const b of p.stateBindings ?? [])
      if (targets.has(b.ref))
        blockers.push({ ref: b.ref, source: "fact:" + b.key, field: "state.bind \xB7 " + b.field });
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
  var tick4 = external_exports.number().int().min(0).max(1e6);
  var routine = schema.shape.actions.element.omit({ choice: true, after: true, until: true, goal: true }).extend({
    id: id.max(120),
    every: tick4.positive(),
    end: tick4.optional()
  }).strict();
  var list2 = external_exports.array(routine).max(100);
  function definitions(p) {
    const pin = p.extensions?.routines;
    if (pin && pin.version !== "1") throw Error("\u65E5\u7A0B\u63D2\u4EF6\u7248\u672C\u4E0D\u7B26");
    return list2.parse(pin?.data ?? []);
  }
  function edit3(p, change) {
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
    const history3 = /* @__PURE__ */ new Map();
    for (const event of view2.events) {
      if (!event.routine || event.at > at) continue;
      if (!history3.has(event.routine)) history3.set(event.routine, []);
      history3.get(event.routine).push(event);
    }
    return definitions(view2.project).filter((r) => r.at <= at || at === view2.through).map((r) => {
      const events = history3.get("routines:" + r.id) ?? [];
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
        (p, c) => edit3(p, (items) => put(items, c.item, byId))
      )
    },
    removals: { routine: (p, key3) => edit3(p, (items) => removeById(items, key3)) },
    simulation: {
      version: "1",
      compile: (_, p) => definitions(p).map(({ id: id2, every, end, ...action3 }) => ({
        ...action3,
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
          at: tick4.optional()
        }).strict(),
        "routine(id,state,at?) \u6700\u8FD1\u73ED\u6B21 running/missed/completed/interrupted/scheduled",
        (v, c) => {
          const row2 = (c.at ?? v.through) <= v.through ? schedule(v, c.at).find((s) => s.r.id === c.id) : void 0;
          return { ok: row2?.state === c.state, actual: row2?.state, source: row2?.last?.id };
        }
      )
    },
    graph(view2, at, { add: add2, edge }) {
      for (const { r, events, state, due, detail } of schedule(view2, at)) {
        const ref = add2("routine", r.id, r.id, { ...r, next: due }, detail, r.at, state);
        if (r.actor) edge(add2("character", r.actor), ref, "assigned");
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
    const success2 = new Set(visible.filter((e) => e.status === "success").map((e) => e.id));
    const written = /* @__PURE__ */ new Map();
    for (const p of v.project.passages)
      if (success2.has(p.event)) for (const ref of [p.event, ...p.reveals]) written.set(ref, p.id);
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
    graph(v, at, { add: add2, edge }) {
      for (const t of turns(v, at)) {
        const ref = add2("opportunity", t.event, t.title, t, t.detail, t.at, t.state);
        edge("event:" + t.event, ref, "turn", t.event);
        if (t.passage) edge(ref, "passage:" + t.passage, "used");
      }
    },
    context: ({ view: view2 }) => {
      const count2 = turns(view2).filter((t) => t.state === "open").length;
      return count2 ? [
        {
          priority: 88,
          text: "\u672A\u5199\u5165\u6B63\u6587\u7684\u884C\u52A8\u8F6C\u6298 " + count2 + " \u4E2A\u3002\u53EF\u7528 world_query \u67E5\u8BE2 opportunity\uFF0Cstate=open\uFF0C\u5199\u5165\u524D\u6838\u5BF9\u89C6\u89D2\u3002"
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

  // src/plugins/diplomacy.ts
  var name2 = id.max(60);
  var party2 = external_exports.object({ actor: name2, faction: name2.optional(), give: name2 }).strict();
  var deal = external_exports.object({
    id: name2,
    from: party2,
    to: party2,
    extra: name2.optional(),
    at: tick3,
    until: tick3,
    delay: tick3,
    minimum: external_exports.number().int().min(-100).max(100),
    bluff: external_exports.boolean().optional(),
    breakWhen: goalSpec.shape.target.optional()
  }).strict();
  var stock = external_exports.object({ id: name2, owner: name2 }).strict();
  var shape2 = external_exports.object({ deals: external_exports.array(deal).max(100), stocks: external_exports.array(stock).max(200) }).strict();
  var owns = (key3) => "\u6301\u6709/" + key3;
  var alliance = (key3) => "\u540C\u76DF/" + key3;
  var holder = (p) => p.faction ? "faction:" + p.faction : p.actor;
  function read2(p) {
    const pin = p.extensions?.diplomacy;
    if (pin && pin.version !== "1") throw Error("\u534F\u5546\u7248\u672C\u4E0D\u7B26");
    const data = shape2.parse(pin ? pin.data : { deals: [], stocks: [] });
    for (const list4 of [data.deals, data.stocks])
      if (new Set(list4.map((t) => t.id)).size !== list4.length) throw Error("\u8D44\u6E90\u6216\u534F\u8BAE\u7F16\u53F7\u91CD\u590D");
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
      const key3 = prefix(d);
      const initiate = key3 + "offer";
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
        id: key3 + id2,
        actor: actor.actor,
        at,
        until,
        priority: base2,
        choice: key3 + choice,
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
          messages: [a, b].map((side2) => ({
            to: side2.actor,
            via,
            believes: sets,
            memory: { note: "\u4EA4\u6362\u5B8C\u6210\uFF0C\u7F14\u7ED3\u540C\u76DF", trust: { person: side2 === a ? b.actor : a.actor, delta: 15 } }
          })),
          onFailure: {
            messages: [a, b].map((side2) => ({
              to: side2.actor,
              via,
              memory: {
                note: "\u4EA4\u5272\u672A\u80FD\u5B8C\u6210",
                ...side2 === b && d.bluff ? { trust: { person: a.actor, delta: -30 } } : {}
              }
            }))
          }
        });
        if (d.breakWhen)
          actions.push({
            id: key3 + "break-" + id2,
            actor: a.actor,
            at,
            until,
            policy: { ...terms(a, ["\u80CC\u7EA6"], ["\u80CC\u7EA6"]), notice: key3 + id2 },
            expects: d.breakWhen,
            needs: { [alliance(d.id)]: true },
            sets: { [alliance(d.id)]: false },
            fragment: frag(a.actor + "\u80CC\u5F03\u76DF\u7EA6"),
            messages: [a, b].map((side2) => ({
              to: side2.actor,
              via,
              delay: side2 === a ? 0 : delay,
              believes: { [alliance(d.id)]: false },
              memory: { note: "\u76DF\u7EA6\u7834\u88C2", ...side2 === b ? { trust: { person: a.actor, delta: -50 } } : {} }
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
        settle2("agree", a, b, key3 + "counter", "final", extra);
        reject("decline", a, b, key3 + "counter", "final");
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
        for (const side2 of ["from", "to"]) {
          link("character", d[side2].actor, "deal:" + d.id, side2 + ".actor");
          link("faction", d[side2].faction, "deal:" + d.id, side2 + ".faction");
        }
      }
    },
    commands: {
      "stock.put": operation(
        external_exports.object({ op: external_exports.literal("stock.put"), item: stock }).strict(),
        "stock.put(item:{id,owner}) T0 \u767B\u8BB0\u540E\u7EED\u4F1A\u4EA4\u63A5\u7684\u552F\u4E00\u5B9E\u7269\u3002id \u4E3A\u7269\u54C1\u6863\u6848\u7684\u88F8 ID\uFF0Cowner \u4E3A\u4EBA\u7269\u88F8 ID \u6216 faction:\u52BF\u529BID\u3002\u6B64\u5904\u8BB0\u5F55\u5B9E\u9645\u6301\u6709\u4EBA\uFF0C\u6240\u6709\u6743\u9700\u53E6\u6709\u4F9D\u636E\u3002",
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
    graph(v, at, { add: add2, edge }) {
      const stocks = read2(v.project).stocks;
      if (stocks.length) {
        const facts2 = snapshot({ ...v, world: v.project.world, branch: v.project.branch }, at);
        for (const s of stocks) {
          const fact = facts2.get(owns(s.id));
          if (!fact) continue;
          const holder2 = String(fact.value);
          const ref = add2("holding", s.id, s.id, fact, holder2);
          edge(holder2.startsWith("faction:") ? holder2 : add2("character", holder2), ref, "owns");
          edge("event:" + fact.source, ref, "transfer");
        }
      }
      for (const item of dealsAt(v, at)) {
        const d = item.deal;
        const ref = add2("deal", d.id, d.id, item, dealLabel[item.state], d.at, item.state);
        for (const side2 of [d.from, d.to]) {
          edge(add2("character", side2.actor), ref, "negotiates");
          edge(ref, "holding:" + side2.give, "terms");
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

  // src/plugins/surety.ts
  var name3 = id.max(60);
  var side = external_exports.object({ actor: name3, balance: id }).strict();
  var contract = external_exports.object({
    id: name3,
    asset: name3,
    borrower: side,
    guarantor: side,
    lender: side,
    amount: tick3.positive(),
    partial: tick3.positive().optional(),
    at: tick3,
    due: tick3.max(999996),
    recover: tick3.optional(),
    when: goalSpec.shape.target.optional(),
    witness: name3.optional(),
    minimum: external_exports.number().int().min(-100).max(100).optional(),
    scope: name3.optional()
  }).strict();
  var schema2 = external_exports.object({ contracts: external_exports.array(contract).max(100) }).strict();
  function read3(p) {
    const pin = p.extensions?.surety;
    if (pin && pin.version !== "1") throw Error("\u62C5\u4FDD\u7248\u672C\u4E0D\u7B26");
    const data = schema2.parse(pin ? pin.data : { contracts: [] });
    if (new Set(data.contracts.map((c) => c.id)).size !== data.contracts.length) throw Error("\u62C5\u4FDD\u7F16\u53F7\u91CD\u590D");
    return data;
  }
  function edit5(p, update) {
    const data = read3(p);
    update(data);
    p.extensions ??= {};
    p.extensions.surety = { version: "1", data };
  }
  var prefix2 = (c) => "surety:" + c.id.length + ":" + c.id + ":";
  function compile4(p) {
    const profiles = agencyData(p);
    const actions = [];
    for (const c of read3(p).contracts) {
      let option2 = function(phase, who, time4, notice, choice, title2, base2, benefits, risks, influences2, trust2) {
        return {
          id: key3 + phase,
          actor: who.actor,
          at: time4,
          until: time4,
          priority: base2,
          choice: key3 + choice,
          policy: {
            ...weigh(profiles, who.actor, void 0, { benefits, risks }),
            ...notice && { notice: key3 + notice },
            ...influences2 && { influences: influences2 },
            ...trust2 && c.minimum !== void 0 && { trust: { person: trust2.actor, min: c.minimum } }
          },
          fragment: fragment2(who.actor + title2)
        };
      }, balance2 = function(remaining, suffix) {
        const missed = "missed" + suffix, claim2 = "claim" + suffix, cover = "cover" + suffix;
        actions.push(
          {
            id: key3 + missed,
            at: due + 1,
            after: suffix ? [key3 + "part"] : [key3 + "lend"],
            checkpoint: { unless: suffix ? [] : [key3 + "return", ...partial ? [key3 + "part"] : []] },
            fragment: fragment2(b.actor + "\u5C1A\u6B20" + unit2(remaining)),
            messages: [
              note2(b, "\u5230\u671F\u5C1A\u6B20" + unit2(remaining)),
              ...[l, g].map((to) => note2(to, b.actor + "\u5230\u671F\u5C1A\u6B20" + unit2(remaining), b, "\u5C65\u7EA6", "\u903E\u671F"))
            ]
          },
          {
            ...option2(claim2, l, due + 2, missed, "demand", "\u5411\u4FDD\u4EBA\u8FFD\u7D22", 2, ["\u8FFD\u7D22"], ["\u4F24\u60C5\u9762"]),
            messages: parties.map((to) => note2(to, l.actor + "\u5411" + g.actor + "\u8FFD\u7D22" + unit2(remaining)))
          },
          {
            ...option2("defer" + suffix, l, due + 2, missed, "demand", "\u6682\u7F13\u8FFD\u7D22", 1, ["\u5BBD\u9650"], []),
            messages: parties.map((to) => note2(to, l.actor + "\u6682\u7F13\u8FFD\u7D22\uFF0C\u6B20\u6B3E\u4ECD\u5728"))
          },
          {
            ...option2(cover, g, due + 3, claim2, "honor", "\u4EE3\u507F" + unit2(remaining), 2, ["\u5B88\u4FDD"], ["\u4EE3\u4ED8"]),
            ...move(g, l, remaining),
            messages: [
              note2(l, g.actor + "\u5DF2\u4EE3\u507F" + unit2(remaining), g, "\u62C5\u4FDD", "\u4EE3\u507F"),
              note2(g, "\u6211\u5DF2\u66FF" + b.actor + "\u4EE3\u507F" + unit2(remaining)),
              note2(b, g.actor + "\u66FF\u6211\u4EE3\u507F" + unit2(remaining), g, "\u4EBA\u60C5", "\u53D7\u60E0")
            ]
          },
          {
            ...option2("refuse" + suffix, g, due + 3, claim2, "honor", "\u62D2\u7EDD\u4EE3\u507F", 1, ["\u62D2\u4ED8"], ["\u5931\u4FDD"]),
            messages: parties.map((to) => note2(to, g.actor + "\u62D2\u7EDD\u4EE3\u507F"))
          },
          {
            id: key3 + "unpaid" + suffix,
            at: due + 4,
            after: [key3 + claim2],
            checkpoint: { unless: [key3 + cover] },
            messages: [note2(l, g.actor + "\u5C1A\u672A\u4EE3\u507F" + unit2(remaining), g, "\u62C5\u4FDD", "\u672A\u4EE3\u507F")]
          }
        );
        if (recover !== void 0)
          actions.push(
            {
              ...option2("recover" + suffix, b, recover, cover, "repair", "\u8865\u507F\u4FDD\u4EBA", 2, ["\u8865\u507F"], ["\u507F\u4ED8"]),
              ...move(b, g, remaining),
              messages: [
                note2(g, b.actor + "\u5DF2\u8865\u507F" + unit2(remaining), b, "\u5C65\u7EA6", "\u8865\u507F"),
                note2(b, "\u5DF2\u8865\u507F" + g.actor + "\u57AB\u4ED8\u7684" + unit2(remaining), g, "\u4EBA\u60C5", "\u5DF2\u507F")
              ]
            },
            {
              ...option2("leave" + suffix, b, recover, cover, "repair", "\u6682\u4E0D\u8865\u507F", 1, ["\u62D6\u6B20"], ["\u5931\u7EA6"]),
              messages: [note2(g, b.actor + "\u5C1A\u672A\u8865\u507F" + unit2(remaining)), note2(b, "\u6211\u5C1A\u672A\u8865\u507F" + g.actor)]
            }
          );
      };
      var option = option2, balance = balance2;
      const { borrower: b, guarantor: g, lender: l, at, due, amount, partial, recover, witness } = c;
      const parties = [b, g, l];
      const actors = parties.map((s) => s.actor);
      if (new Set(actors).size !== 3 || witness && actors.includes(witness) || new Set(parties.map((s) => s.balance)).size !== 3)
        throw Error("\u501F\u65B9\u3001\u4FDD\u4EBA\u3001\u51FA\u501F\u65B9\u548C\u8BC1\u4EBA\u987B\u4E0D\u540C\uFF0C\u4E09\u65B9\u5404\u7528\u72EC\u7ACB\u4F59\u989D \xB7 " + c.id);
      if (due < at + 3 || recover !== void 0 && recover < due + 4)
        throw Error("\u5230\u671F\u987B\u5728\u53D1\u8D77\u4E09\u523B\u540E\uFF0C\u8FFD\u507F\u987B\u5728\u5230\u671F\u56DB\u523B\u540E \xB7 " + c.id);
      if (partial !== void 0 && partial >= amount) throw Error("\u90E8\u5206\u5F52\u8FD8\u987B\u5C0F\u4E8E\u672C\u91D1 \xB7 " + c.id);
      const key3 = prefix2(c);
      if (p.actions.some((a) => a.id.startsWith(key3))) throw Error("\u62C5\u4FDD\u884C\u52A8\u7F16\u53F7\u524D\u7F00\u5DF2\u4FDD\u7559 \xB7 " + c.id);
      const credit = (aspect) => c.scope ? aspect + "/" + c.scope : aspect;
      const via = "\u62C5\u4FDD/" + c.id;
      const unit2 = (n) => c.asset + " \xD7 " + n;
      const fragment2 = (title2) => ({ track: c.id, title: title2, detail: unit2(amount) + "\uFF0C\u5230\u671F T" + due });
      const note2 = (to, text3, person, aspect = "", value3 = "") => ({
        to: to.actor,
        via,
        memory: {
          note: text3,
          ...person && { attitude: { person: person.actor, aspects: { [credit(aspect)]: value3 } } }
        }
      });
      const influence = (person, aspect, value3, weight) => ({
        person: person.actor,
        aspect: credit(aspect),
        value: value3,
        weight
      });
      const move = (from, to, n) => ({
        consume: { [from.balance]: n },
        produce: { [to.balance]: n }
      });
      actions.push(
        {
          ...option2("request", b, at, void 0, "apply", "\u8BF7\u6C42\u62C5\u4FDD", 1, ["\u501F\u7528"], ["\u8D1F\u503A"]),
          ...c.when && { expects: c.when },
          messages: [
            note2(g, b.actor + "\u8BF7\u6211\u4E3A\u5411" + l.actor + "\u501F" + unit2(amount) + "\u4F5C\u4FDD\uFF0C\u5230\u671F T" + due),
            note2(b, "\u6211\u5411" + l.actor + "\u501F" + unit2(amount) + "\uFF0C\u8BF7" + g.actor + "\u4F5C\u4FDD")
          ]
        },
        {
          ...option2(
            "guarantee",
            g,
            at + 1,
            "request",
            "back",
            "\u7B54\u5E94\u4F5C\u4FDD",
            0,
            ["\u62C5\u4FDD"],
            ["\u4EE3\u507F"],
            [influence(b, "\u5C65\u7EA6", "\u6309\u671F", 5), influence(b, "\u5C65\u7EA6", "\u8865\u507F", 2)],
            b
          ),
          messages: [
            note2(b, g.actor + "\u7B54\u5E94\u4F5C\u4FDD"),
            note2(g, "\u6211\u7B54\u5E94\u4E3A" + b.actor + "\u62C5\u4FDD" + unit2(amount)),
            note2(l, g.actor + "\u4E3A" + b.actor + "\u62C5\u4FDD\u501F" + unit2(amount) + "\uFF0C\u5230\u671F T" + due),
            ...witness ? [{ to: witness, via: "\u76EE\u51FB", memory: { note: b.actor + "\u548C" + g.actor + "\u4EA4\u8C08\u8FC7" } }] : []
          ]
        },
        {
          ...option2(
            "decline",
            g,
            at + 1,
            "request",
            "back",
            "\u62D2\u7EDD\u4F5C\u4FDD",
            1,
            ["\u4FDD\u7559"],
            [],
            [influence(b, "\u5C65\u7EA6", "\u903E\u671F", 30)]
          ),
          messages: [note2(b, g.actor + "\u62D2\u7EDD\u4F5C\u4FDD"), note2(g, "\u6211\u62D2\u7EDD\u4E3A" + b.actor + "\u4F5C\u4FDD")]
        },
        {
          ...option2(
            "lend",
            l,
            at + 2,
            "guarantee",
            "offer",
            "\u4EA4\u4ED8" + unit2(amount),
            0,
            ["\u51FA\u501F"],
            ["\u635F\u5931"],
            [influence(b, "\u5C65\u7EA6", "\u6309\u671F", 5), influence(g, "\u62C5\u4FDD", "\u4EE3\u507F", 5)],
            g
          ),
          ...move(l, b, amount),
          messages: parties.map(
            (to) => note2(to, l.actor + "\u5DF2\u5411" + b.actor + "\u4EA4\u4ED8" + unit2(amount) + "\uFF0C\u5230\u671F T" + due)
          ),
          onFailure: { messages: parties.map((to) => note2(to, "\u4EA4\u4ED8\u672A\u6210\uFF0C\u672A\u4EA7\u751F\u503A\u52A1")) }
        },
        {
          ...option2(
            "deny",
            l,
            at + 2,
            "guarantee",
            "offer",
            "\u62D2\u7EDD\u51FA\u501F",
            1,
            ["\u4FDD\u7559"],
            [],
            [influence(b, "\u5C65\u7EA6", "\u903E\u671F", 30), influence(g, "\u62C5\u4FDD", "\u672A\u4EE3\u507F", 30)]
          ),
          messages: parties.map((to) => note2(to, l.actor + "\u62D2\u7EDD\u5411" + b.actor + "\u51FA\u501F"))
        },
        {
          ...option2("return", b, due, "lend", "settle", "\u6309\u671F\u5F52\u8FD8", 2, ["\u5B88\u7EA6"], ["\u5F52\u8FD8"]),
          ...move(b, l, amount),
          messages: [
            note2(b, "\u5DF2\u5F52\u8FD8" + unit2(amount)),
            ...[l, g].map((to) => note2(to, b.actor + "\u6309\u671F\u5F52\u8FD8" + unit2(amount), b, "\u5C65\u7EA6", "\u6309\u671F"))
          ]
        },
        {
          ...option2("withhold", b, due, "lend", "settle", "\u4E0D\u4EA4\u8FD8", 1, ["\u7559\u7528"], ["\u5931\u7EA6"]),
          messages: [note2(b, "\u6211\u6CA1\u6709\u5F52\u8FD8" + unit2(amount))]
        }
      );
      if (partial !== void 0)
        actions.push({
          ...option2("part", b, due, "lend", "settle", "\u5148\u8FD8" + unit2(partial), 0, ["\u5206\u671F"], ["\u90E8\u5206\u5F52\u8FD8"]),
          ...move(b, l, partial),
          messages: parties.map(
            (to) => note2(to, b.actor + "\u5DF2\u5F52\u8FD8" + unit2(partial) + "\uFF0C\u4F59" + unit2(amount - partial))
          )
        });
      balance2(amount, "");
      if (partial !== void 0) balance2(amount - partial, "-part");
    }
    return actions;
  }
  var states = [
    "waiting",
    "requested",
    "guaranteed",
    "declined",
    "expired",
    "unfunded",
    "lent",
    "returned",
    "partial",
    "overdue",
    "deferred",
    "claimed",
    "unpaid",
    "covered",
    "recovered"
  ];
  var label2 = {
    waiting: "\u5F85\u53D1\u8D77",
    requested: "\u8BF7\u4EBA\u4F5C\u4FDD",
    guaranteed: "\u5DF2\u4F5C\u4FDD",
    declined: "\u5DF2\u62D2\u7EDD",
    expired: "\u672A\u6210\u7EA6",
    unfunded: "\u4EA4\u4ED8\u672A\u6210",
    lent: "\u5DF2\u501F\u51FA",
    returned: "\u6309\u671F\u5F52\u8FD8",
    partial: "\u90E8\u5206\u5F52\u8FD8",
    overdue: "\u5DF2\u903E\u671F",
    deferred: "\u6682\u7F13\u8FFD\u7D22",
    claimed: "\u5DF2\u8FFD\u7D22",
    unpaid: "\u4FDD\u4EBA\u672A\u4ED8",
    covered: "\u4FDD\u4EBA\u5DF2\u4EE3\u507F",
    recovered: "\u5DF2\u8865\u507F\u4FDD\u4EBA"
  };
  var success = /* @__PURE__ */ new Map([
    ["request", "requested"],
    ["guarantee", "guaranteed"],
    ["decline", "declined"],
    ["deny", "declined"],
    ["lend", "lent"],
    ["return", "returned"],
    ["part", "partial"],
    ["missed", "overdue"],
    ["defer", "deferred"],
    ["claim", "claimed"],
    ["unpaid", "unpaid"],
    ["cover", "covered"],
    ["recover", "recovered"]
  ]);
  function ledger(c, path) {
    let state = "waiting";
    let source;
    let lent = 0, returned = 0, covered = 0, recovered = 0;
    const decisions = [];
    for (const e of path) {
      const phase = e.id.slice(prefix2(c).length).replace(/-part$/, "");
      if (e.status === "success") {
        if (phase === "lend") lent += e.spent[c.lender.balance];
        if (phase === "return" || phase === "part") returned += e.spent[c.borrower.balance];
        if (phase === "cover") covered += e.spent[c.guarantor.balance];
        if (phase === "recover") recovered += e.spent[c.borrower.balance];
        const next = success.get(phase);
        if (next) {
          state = next;
          source = e.id;
        }
      } else if (phase === "lend" && e.status === "failed") {
        state = "unfunded";
        source = e.id;
      } else if (!lent && e.status === "expired") {
        state = "expired";
        source = e.id;
      }
      if (e.decision)
        decisions.push({
          event: e.id,
          at: e.at,
          actor: e.actor,
          phase,
          status: e.status,
          score: e.decision.assessment?.score,
          influences: e.decision.assessment?.influences
        });
    }
    return {
      contract: c,
      state,
      source,
      lent,
      returned,
      covered,
      recovered,
      owedToLender: lent - returned - covered,
      owedToGuarantor: covered - recovered,
      decisions,
      events: path.map((e) => e.id)
    };
  }
  function changesOfMind(rows2) {
    const reversals = /* @__PURE__ */ new Map();
    const last = /* @__PURE__ */ new Map();
    const choices = rows2.flatMap(
      ({ contract: contract2, decisions }) => decisions.filter((d) => d.status === "success").map((d) => ({ contract: contract2, d }))
    );
    for (const { contract: c, d } of choices.sort((a, b) => a.d.at - b.d.at)) {
      const role = ["guarantee", "decline"].includes(d.phase) ? "guarantor" : ["lend", "deny"].includes(d.phase) ? "lender" : void 0;
      if (!role) continue;
      const key3 = JSON.stringify([
        role,
        c.borrower.actor,
        c.guarantor.actor,
        c.lender.actor,
        c.asset,
        c.amount,
        c.scope,
        c.minimum
      ]);
      const before = last.get(key3);
      const after = { ...d, contract: c.id };
      last.set(key3, after);
      if (!before || before.phase === after.phase || before.at >= after.at) continue;
      const list4 = reversals.get(c.id) ?? [];
      list4.push({ role, before, after });
      reversals.set(c.id, list4);
    }
    return rows2.map((row2) => {
      const changes = reversals.get(row2.contract.id) ?? [];
      return { ...row2, changedDecision: !!changes.length, reversals: changes };
    });
  }
  function describeReversal(r) {
    const actions = {
      guarantee: "\u4F5C\u4FDD",
      decline: "\u62D2\u4FDD",
      lend: "\u51FA\u501F",
      deny: "\u62D2\u501F"
    };
    const { before, after } = r;
    const reasons = after.influences?.map((f) => f.person + "\u7684" + f.aspect + "\u4E3A" + f.value);
    return after.actor + "\u4E0A\u6B21" + actions[before.phase] + "\uFF0C\u8FD9\u6B21" + actions[after.phase] + (reasons?.length ? "\uFF0C\u8003\u8651\u4E86" + reasons.join("\u3001") : "");
  }
  function suretiesAt(v, at = v.through) {
    const contracts = read3(v.project).contracts.filter((c) => c.at <= at);
    const paths = new Map(contracts.map((c) => [prefix2(c), []]));
    for (const e of v.events)
      if (e.at <= at && e.id.startsWith("surety:")) paths.get(e.id.slice(0, e.id.lastIndexOf(":") + 1))?.push(e);
    return changesOfMind(contracts.map((c) => ledger(c, paths.get(prefix2(c)))));
  }
  var surety = {
    id: "surety",
    appliesTo: (v) => !!v.project.extensions?.surety,
    nodes: ["surety"],
    entityLinks(p, link) {
      if (!p.extensions?.surety) return;
      for (const c of read3(p).contracts) {
        const source = "surety:" + c.id;
        for (const role of ["borrower", "guarantor", "lender"])
          link("character", c[role].actor, source, role + ".actor");
        link("character", c.witness, source, "witness");
        link("thread", c.id, source, "id");
      }
    },
    commands: {
      "surety.put": operation(
        external_exports.object({ op: external_exports.literal("surety.put"), item: contract }).strict(),
        "surety.put(item:{id,asset,borrower,guarantor,lender,amount,at,due,partial?,recover?,when?,witness?,scope?,minimum?}) \u4E09\u65B9\u5404\u7528 {actor,balance}\u3001profile.put \u548C\u5DF2\u521D\u59CB\u5316\u7684\u72EC\u7ACB\u6570\u503C\u4F59\u989D\u3002\u504F\u597D \u62C5\u4FDD\u3001\u51FA\u501F\u3001\u5B88\u7EA6\u3001\u5206\u671F\u3001\u8FFD\u7D22\u3001\u5B88\u4FDD\u3001\u8865\u507F\u3002due\u2265at+3\uFF0Crecover\u2265due+4",
        (p, c) => edit5(p, (d) => put(d.contracts, c.item, byId))
      )
    },
    removals: { surety: (p, id2) => edit5(p, (d) => removeById(d.contracts, id2)) },
    simulation: { version: "1", compile: (_, p) => compile4(p) },
    checks: {
      surety: condition(
        external_exports.object({
          kind: external_exports.literal("surety"),
          id,
          state: external_exports.enum(states),
          changedDecision: external_exports.boolean().optional(),
          owedToLender: tick3.optional(),
          owedToGuarantor: tick3.optional()
        }).strict(),
        "surety(id,state,owedToLender?,owedToGuarantor?,changedDecision?) " + states.join("/") + "\u3002\u4F5C\u8005\u67E5 reversals \u53EF\u5BF9\u7167\u6539\u53E3\u524D\u540E\u7684\u9009\u62E9",
        (v, c) => {
          const row2 = suretiesAt(v).find((s) => s.contract.id === c.id);
          return {
            ok: row2?.state === c.state && (c.changedDecision === void 0 || c.changedDecision === row2.changedDecision) && (c.owedToLender === void 0 || c.owedToLender === row2.owedToLender) && (c.owedToGuarantor === void 0 || c.owedToGuarantor === row2.owedToGuarantor),
            actual: row2?.state,
            source: row2?.source,
            ...c.changedDecision !== void 0 && { changedDecision: row2?.changedDecision },
            owedToLender: row2?.owedToLender,
            owedToGuarantor: row2?.owedToGuarantor
          };
        }
      )
    },
    graph(v, at, { add: add2, edge }) {
      for (const row2 of suretiesAt(v, at)) {
        const c = row2.contract;
        const turns2 = row2.reversals.map(describeReversal);
        const ref = add2(
          "surety",
          c.id,
          c.id,
          row2,
          [c.asset, label2[row2.state], ...turns2].join(" \xB7 "),
          c.at,
          row2.state
        );
        for (const role of ["borrower", "guarantor", "lender"])
          edge(add2("character", c[role].actor), ref, role);
        if (c.witness && row2.decisions.some((d) => d.phase === "guarantee" && d.status === "success"))
          edge(add2("character", c.witness), ref, "witnessed", prefix2(c) + "guarantee");
        for (const id2 of row2.events) edge(ref, "event:" + id2, "round", id2);
      }
    },
    panels: [
      {
        id: "sureties",
        title: "\u62C5\u4FDD\u4E0E\u8FFD\u507F",
        order: 55,
        rows: (v) => suretiesAt(v).map(({ contract: c, state, source, owedToLender, owedToGuarantor, reversals }) => ({
          title: c.id + " \xB7 " + label2[state],
          detail: c.borrower.actor + "\u501F" + c.asset + "\uFF0C\u5230\u671F T" + c.due + "\uFF0C\u5C1A\u6B20" + c.lender.actor + " " + owedToLender + "\uFF0C\u6B20\u4FDD\u4EBA" + c.guarantor.actor + " " + owedToGuarantor + reversals.map((r) => "\u3002" + describeReversal(r)).join(""),
          event: source
        }))
      }
    ]
  };

  // src/plugins/practice.ts
  var name4 = id.max(60);
  var member2 = external_exports.object({
    actor: name4,
    initial: name4,
    learn: external_exports.boolean().optional(),
    sanction: external_exports.object({ balance: id, amount: tick3.positive() }).strict().optional()
  }).strict();
  var visit = external_exports.object({ at: tick3.positive().max(999998), visitor: name4, host: name4 }).strict();
  var practice = external_exports.object({
    id: name4,
    at: tick3,
    codes: external_exports.tuple([name4, name4]),
    feedback: external_exports.boolean().optional(),
    location: id.max(80).refine((v) => v !== "\u5728\u9014", "\u9700\u6307\u5B9A\u4F1A\u9762\u5730\u70B9").optional(),
    members: external_exports.array(member2).min(2).max(80),
    visits: external_exports.array(visit).min(1).max(250).optional(),
    rotation: external_exports.object({ count: tick3.positive().max(250), every: tick3.min(3).optional() }).strict().optional()
  }).strict();
  var shape3 = external_exports.object({ practices: external_exports.array(practice).max(40) }).strict();
  var field2 = (id2) => "\u4E60\u60EF/" + id2;
  var prefix3 = (s) => "practice:" + s.id.length + ":" + s.id + ":";
  var encounter = (s, v) => prefix3(s) + v.at + ":" + v.visitor.length + ":" + v.visitor + ":";
  function read4(p) {
    const pin = p.extensions?.practice;
    if (pin && pin.version !== "1") throw Error("\u60EF\u4F8B\u7248\u672C\u4E0D\u7B26");
    const data = shape3.parse(pin ? pin.data : { practices: [] });
    if (new Set(data.practices.map((s) => s.id)).size !== data.practices.length) throw Error("\u60EF\u4F8B\u7F16\u53F7\u91CD\u590D");
    return data;
  }
  function edit6(p, update) {
    const data = read4(p);
    update(data);
    p.extensions ??= {};
    p.extensions.practice = { version: "1", data };
  }
  function meetings(s) {
    if (!!s.rotation === !!s.visits) throw Error("\u8BF7\u63D0\u4F9B visits \u6216 rotation\uFF0C\u4E8C\u9009\u4E00 \xB7 " + s.id);
    if (!s.rotation) return s.visits;
    const { count: count2, every = 3 } = s.rotation;
    const ring = s.members.map((m) => m.actor);
    if (Math.floor(ring.length / 2) * count2 > 250 || s.at + (count2 - 1) * every + 3 > 1e6)
      throw Error("\u8F6E\u6362\u8D85\u8FC7 250 \u6B21\u4F1A\u9762\u6216\u6545\u4E8B\u65F6\u95F4\u4E0A\u9650 \xB7 " + s.id);
    if (ring.length % 2) ring.push(void 0);
    const visits = [];
    for (let r = 0; r < count2; r++) {
      const round = r % (ring.length - 1);
      const swap = Math.floor(r / (ring.length - 1)) % 2;
      for (let i = 0; i < ring.length / 2; i++) {
        const a = ring[i], b = ring[ring.length - 1 - i];
        if (!a || !b) continue;
        const reverse = (i === 0 ? round : i) % 2 !== swap;
        visits.push({ at: s.at + 1 + r * every, visitor: reverse ? b : a, host: reverse ? a : b });
      }
      ring.splice(1, 0, ring.pop());
    }
    return visits;
  }
  function validate(s, p, visits) {
    const members = new Map(s.members.map((m) => [m.actor, m]));
    const domain = p.domains[field2(s.id)];
    if (members.size !== s.members.length || s.codes[0] === s.codes[1] || s.members.some((m) => !s.codes.includes(m.initial)) || domain?.length !== 2 || !s.codes.every((k) => domain.includes(k)))
      throw Error("\u60EF\u4F8B\u9700\u8981\u4E24\u4E2A\u4E0D\u540C\u505A\u6CD5\u3001\u5BF9\u5E94\u53D6\u503C\u548C\u4E0D\u91CD\u590D\u7684\u6210\u5458\uFF0C\u5404\u6709\u4E00\u4E2A\u521D\u59CB\u505A\u6CD5 \xB7 " + s.id);
    if (p.actions.some((a) => a.id.startsWith(prefix3(s)))) throw Error("\u60EF\u4F8B\u884C\u52A8\u7F16\u53F7\u524D\u7F00\u5DF2\u4FDD\u7559 \xB7 " + s.id);
    const occupied = /* @__PURE__ */ new Set();
    for (const v of visits) {
      if (v.at <= s.at || v.visitor === v.host || !members.has(v.visitor) || !members.has(v.host))
        throw Error("\u4F1A\u9762\u987B\u665A\u4E8E\u521D\u59CB\u65F6\u523B\uFF0C\u53CC\u65B9\u987B\u662F\u4E0D\u540C\u7684\u5DF2\u767B\u8BB0\u6210\u5458 \xB7 " + s.id);
      for (const [at, actor] of [
        [v.at, v.visitor],
        [v.at + 1, v.host],
        [v.at + 2, v.visitor]
      ]) {
        const slot = JSON.stringify([at, actor]);
        if (occupied.has(slot)) throw Error("\u540C\u4E00\u60EF\u4F8B\u7684\u4F1A\u9762\u884C\u52A8\u91CD\u53E0 \xB7 " + actor + " T" + at);
        occupied.add(slot);
      }
    }
    return members;
  }
  function compile5(p) {
    const profiles = agencyData(p);
    const output = [];
    const terms = (m, benefits, risks) => profiles.profiles.some((r) => r.id === m.actor) ? weigh(profiles, m.actor, void 0, { benefits, risks }) : { gains: {}, fears: {} };
    for (const s of read4(p).practices) {
      const visits = meetings(s);
      const members = validate(s, p, visits);
      const habit = field2(s.id);
      const via = "\u4F1A\u9762/" + s.id;
      output.push({
        id: prefix3(s) + "begin",
        at: s.at,
        messages: s.members.map(({ actor, initial }) => ({
          to: actor,
          via: "\u65E7\u4E60",
          believes: { [habit]: initial },
          memory: { note: s.id + "\uFF0C\u6211\u4E60\u60EF\u7528" + initial }
        }))
      });
      for (const v of visits) {
        const key3 = encounter(s, v);
        const visitor = members.get(v.visitor), host = members.get(v.host);
        const present = s.location ? {
          needs: {
            ["\u4F4D\u7F6E/" + v.visitor]: s.location,
            ["\u4F4D\u7F6E/" + v.host]: s.location
          }
        } : {};
        const fragment2 = (title2) => ({ track: s.id, title: title2, detail: v.visitor + "\u4E0E" + v.host + "\u4F1A\u9762" });
        const tell = (to, note2) => ({ to, via, memory: { note: note2 } });
        for (const [i, code] of s.codes.entries()) {
          let respond2 = function(enforce) {
            const phase = (enforce ? "enforce-" : "differ-") + i;
            const correction = key3 + phase;
            const cost = enforce && host.sanction;
            const reply = v.host + (enforce ? "\u62D2\u7EDD" : "\u901A\u878D\u4E86") + code;
            const note2 = reply + (s.feedback === false ? "" : "\uFF0C\u793A\u8303\u4E86" + other);
            output.push({
              ...answer,
              id: correction,
              expects: { [habit]: other },
              priority: enforce ? 2 : 1,
              policy: {
                notice: display,
                ...enforce ? terms(host, ["\u6267\u884C"], ["\u6267\u7F5A"]) : terms(host, ["\u901A\u878D"], [])
              },
              fragment: fragment2(reply),
              ...cost && {
                consume: { [cost.balance]: cost.amount },
                onFailure: { messages: [tell(v.host, "\u6211\u8FD9\u6B21\u672A\u80FD\u6267\u884C")] }
              },
              messages: [tell(v.visitor, note2)]
            });
            if (s.feedback === false) return;
            const choice = {
              at: v.at + 2,
              until: v.at + 2,
              actor: v.visitor,
              choice: key3 + "learn",
              expects: { [habit]: code }
            };
            if (visitor.learn !== false)
              output.push({
                ...choice,
                id: key3 + "adopt-" + phase,
                priority: 2,
                policy: { notice: correction, ...terms(visitor, ["\u8DDF\u5B66"], ["\u6539\u4E60"]) },
                fragment: fragment2(v.visitor + "\u6539\u7528" + other),
                messages: [{ ...tell(v.visitor, "\u6211\u51B3\u5B9A\u6539\u7528" + other), believes: { [habit]: other } }]
              });
            output.push({
              ...choice,
              id: key3 + "refuse-" + phase,
              priority: 1,
              policy: { notice: correction, ...terms(visitor, ["\u5B88\u65E7"], []) },
              fragment: fragment2(v.visitor + "\u4FDD\u7559" + code),
              messages: [tell(v.visitor, "\u6211\u4ECD\u7528" + code)]
            });
          };
          var respond = respond2;
          const other = s.codes[1 - i];
          const display = key3 + "show-" + i;
          output.push({
            id: display,
            actor: v.visitor,
            at: v.at,
            until: v.at,
            choice: key3 + "show",
            ...present,
            priority: 1,
            policy: { gains: {}, fears: {} },
            expects: { [habit]: code },
            fragment: fragment2(v.visitor + "\u7528" + code),
            messages: [tell(v.host, v.visitor + "\u7528" + code)]
          });
          const answer = {
            actor: v.host,
            at: v.at + 1,
            until: v.at + 1,
            priority: 1,
            choice: key3 + "reply",
            ...present
          };
          output.push({
            ...answer,
            id: key3 + "match-" + i,
            expects: { [habit]: code },
            policy: { notice: display, gains: {}, fears: {} },
            fragment: fragment2("\u53CC\u65B9\u90FD\u7528" + code),
            messages: [tell(v.visitor, v.host + "\u8BA4\u53EF" + code)]
          });
          respond2(false);
          if (host.sanction) respond2(true);
        }
      }
      if (output.length > 5e3) throw Error("\u60EF\u4F8B\u884C\u52A8\u8D85\u8FC7 5000\uFF0C\u8BF7\u51CF\u5C11\u4F1A\u9762");
    }
    return output;
  }
  function visitAt(s, v, path, transmissions) {
    const key3 = encounter(s, v);
    const phase = (e) => e.id.slice(key3.length).split("-")[0];
    const byPhase = (names3) => path.find((e) => names3.includes(phase(e)) && e.status !== "expired");
    const display = byPhase(["show"]);
    const answer = byPhase(["match", "differ", "enforce"]);
    const learn = byPhase(["adopt", "refuse"]);
    const cost = answer?.spent;
    if (learn?.status === "success" && phase(learn) === "adopt" && answer?.status === "success") {
      const teacherSource = answer.informedBy.find((id2) => id2 !== display?.id);
      const code = learn.messages[0]?.believes?.[field2(s.id)];
      if (teacherSource && typeof code === "string" && learn.informedBy.includes(answer.id))
        transmissions.push({
          at: learn.at,
          teacher: v.host,
          learner: v.visitor,
          code,
          event: learn.id,
          demonstration: answer.id,
          teacherSource
        });
    }
    return {
      ...v,
      displayed: display?.status === "success" ? s.codes[Number(display.id.at(-1))] : void 0,
      displayStatus: display?.status,
      response: answer && phase(answer),
      status: answer?.status,
      decision: learn?.status === "success" ? phase(learn) : void 0,
      cost,
      events: path.map((e) => e.id)
    };
  }
  function practicesAt(v, at = v.through) {
    const definitions2 = read4(v.project).practices.filter((s) => s.at <= at);
    const actors = new Set(definitions2.flatMap((s) => s.members.map((m) => m.actor)));
    const inbox = reportsByActor(v.events, at, (m) => !!m.believes && actors.has(m.to));
    const current2 = new Map([...inbox].map(([actor, reports]) => [actor, reportBeliefs(reports)]));
    const paths = /* @__PURE__ */ new Map();
    for (const e of v.events) {
      if (e.at > at || !e.id.startsWith("practice:")) continue;
      const key3 = e.id.slice(0, e.id.lastIndexOf(":") + 1);
      const group2 = paths.get(key3) ?? [];
      group2.push(e);
      paths.set(key3, group2);
    }
    return definitions2.map((s) => {
      const members = s.members.map((m) => {
        const known = current2.get(m.actor)?.get(field2(s.id));
        return { ...m, current: known?.value, source: known?.source };
      });
      const transmissions = [];
      const visits = meetings(s).filter((m) => m.at <= at).sort((a, b) => a.at - b.at).map((m) => visitAt(s, m, paths.get(encounter(s, m)) ?? [], transmissions));
      const count2 = (code) => members.filter((m) => m.current === code).length;
      const distribution = Object.fromEntries(s.codes.map((code) => [code, count2(code)]));
      const state = members.some((m) => m.current === void 0) ? "uncertain" : new Set(members.map((m) => m.current)).size === 1 ? "unanimous" : "mixed";
      const spent = {};
      for (const visit2 of visits)
        for (const [k, n] of Object.entries(visit2.cost ?? {}))
          spent[k] = (Object.hasOwn(spent, k) ? spent[k] : 0) + n;
      return {
        id: s.id,
        at: s.at,
        codes: s.codes,
        feedback: s.feedback !== false,
        location: s.location,
        state,
        members,
        distribution,
        visits,
        transmissions,
        matched: visits.filter((m) => m.response === "match" && m.status === "success").length,
        mismatched: visits.filter((m) => m.response === "differ" || m.response === "enforce").length,
        enforced: visits.filter((m) => m.response === "enforce" && m.status === "success").length,
        blocked: visits.filter((m) => m.response === "enforce" && m.status === "failed").length,
        adopted: visits.filter((m) => m.decision === "adopt").length,
        refused: visits.filter((m) => m.decision === "refuse").length,
        spent
      };
    });
  }
  var practices = {
    id: "practice",
    appliesTo: (v) => !!v.project.extensions?.practice,
    nodes: ["practice"],
    entityLinks(p, link) {
      if (!p.extensions?.practice) return;
      for (const s of read4(p).practices) {
        link("thread", s.id, "practice:" + s.id, "id");
        link("location", s.location, "practice:" + s.id, "location");
        for (const m of s.members) link("character", m.actor, "practice:" + s.id, "members.actor");
      }
    },
    commands: {
      "practice.put": operation(
        external_exports.object({ op: external_exports.literal("practice.put"), item: practice }).strict(),
        "practice.put(item:{id,at,codes:[\u505A\u6CD5\u7532,\u505A\u6CD5\u4E59],members:[{actor,initial,learn?,sanction?:{balance,amount}}],visits?:[{at,visitor,host}],rotation?:{count,every?},location?,feedback?}) \u4F1A\u9762\u8868\u6216\u8F6E\u6362\u4E8C\u9009\u4E00\u3002\u53EF\u8981\u6C42\u540C\u5730\u3002profile \u53EF\u6307\u5B9A \u8DDF\u5B66\u3001\u5B88\u65E7\u3001\u6267\u884C\u3001\u901A\u878D",
        (p, c) => edit6(p, (d) => {
          const key3 = field2(c.item.id);
          if (!d.practices.some((s) => s.id === c.item.id) && Object.hasOwn(p.domains, key3))
            throw Error("\u5DF2\u6709\u540C\u540D\u5C5E\u6027 \xB7 " + key3);
          put(d.practices, c.item, byId);
          p.domains[key3] = [...c.item.codes];
        })
      )
    },
    removals: {
      practice: (p, id2) => edit6(p, (d) => {
        removeById(d.practices, id2);
        if (Object.hasOwn(p.domains, field2(id2))) removeDomain(p, field2(id2));
      })
    },
    simulation: { version: "1", compile: (_, p) => compile5(p) },
    checks: {
      practice: condition(
        external_exports.object({
          kind: external_exports.literal("practice"),
          id,
          state: external_exports.enum(["mixed", "unanimous", "uncertain"]),
          adopted: tick3.optional(),
          refused: tick3.optional(),
          enforced: tick3.optional(),
          blocked: tick3.optional()
        }).strict(),
        "practice(id,state,adopted?,refused?,enforced?,blocked?) mixed/unanimous/uncertain\u3002\u4F5C\u8005\u67E5 transmissions \u53EF\u8FFD\u6EAF\u8C01\u5411\u8C01\u5B66\u4F1A",
        (v, c) => {
          const row2 = practicesAt(v).find((r) => r.id === c.id);
          const fields5 = ["adopted", "refused", "enforced", "blocked"];
          return {
            ok: row2?.state === c.state && fields5.every((k) => c[k] === void 0 || c[k] === row2[k]),
            actual: row2?.state,
            ...Object.fromEntries(fields5.map((k) => [k, row2?.[k]]))
          };
        }
      )
    },
    graph(v, at, { add: add2, edge }) {
      for (const row2 of practicesAt(v, at)) {
        const ref = add2(
          "practice",
          row2.id,
          row2.id,
          row2,
          "\u8DDF\u5B66 " + row2.adopted + "\uFF0C\u4FDD\u7559 " + row2.refused,
          row2.at,
          row2.state
        );
        for (const m of row2.members) edge(add2("character", m.actor), ref, "participates");
        for (const visit2 of row2.visits)
          for (const event of visit2.events) edge(ref, "event:" + event, "round", event);
      }
    },
    panels: [
      {
        id: "practices",
        title: "\u5730\u65B9\u60EF\u4F8B",
        order: 56,
        rows: (v) => practicesAt(v).map((row2) => ({
          title: row2.id + " \xB7 " + row2.codes.map((k) => k + " " + row2.distribution[k]).join(" / "),
          detail: "\u4E00\u81F4 " + row2.matched + "\uFF0C\u5206\u6B67 " + row2.mismatched + "\uFF0C\u8DDF\u5B66 " + row2.adopted + "\uFF0C\u4FDD\u7559 " + row2.refused + "\uFF0C\u6267\u7F5A " + row2.enforced + "\uFF0C\u6267\u7F5A\u672A\u6210 " + row2.blocked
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
    const visible = view2.events.filter((e) => e.at <= at);
    return p.goals.flatMap((g) => {
      if (!g.motive || g.at > at && at < view2.through) return [];
      const intent = goalProgress(p, visible, g, at);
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
    const { beats, lanes } = storyTracks(view2);
    const events = view2.events.filter((e) => e.at <= view2.through && (e.fragment || beats.has(e.id)));
    const latest2 = new Map(events.flatMap((e) => lanes(e).map((track) => [track, e])));
    const tracks = /* @__PURE__ */ new Set([...rows2.map((r) => r.thread), ...latest2.keys()]);
    const byId2 = new Map(view2.events.map((e) => [e.id, e]));
    const sources2 = authorSources(view2.events, view2.project);
    return [...tracks].map((thread) => {
      const steps = rows2.filter((r) => r.thread === thread);
      const recent = latest2.get(thread);
      const from = new Set(
        [...recent ? sources2(recent) : [], ...recent?.causes ?? []].flatMap((id2) => {
          const e = byId2.get(id2);
          return e && (e.fragment || beats.has(id2)) ? lanes(e) : [];
        }).filter((t) => t && t !== thread)
      );
      const progress2 = steps.length ? " \xB7 \u9636\u6BB5 " + steps.filter((s) => s.intent.completed).length + "/" + steps.length : "";
      const detail = steps.map(
        (s) => [
          s.actor + " \xB7 " + s.id + " \xB7 \u7B2C " + s.stage + " \u9636\u6BB5 \xB7 " + s.goal,
          s.at > view2.through ? "T" + s.at + " \u5F00\u59CB \xB7 \u622A\u6B62 T" + s.until : labels2[s.intent.state] + " \xB7 \u622A\u6B62 T" + s.until,
          s.intent.steps.join(" \u2192 ")
        ].filter(Boolean).join("\u3000")
      );
      if (recent) {
        const beat2 = beats.get(recent.id)?.find((b) => b.threads.includes(thread));
        detail.push(
          "\u6700\u8FD1 T" + recent.at + " \xB7 " + (beat2?.title ?? beat2?.choice ?? recent.fragment?.title ?? recent.id)
        );
      }
      if (from.size) detail.push("\u5173\u8054\u6545\u4E8B\u7EBF \xB7 " + [...from].join("\u3001"));
      return { title: thread + progress2, detail: detail.join("\n"), event: recent?.id };
    });
  }
  var storylines = {
    id: "storylines",
    appliesTo: (v, at) => !!v.project.beats?.length || v.project.entities?.some((e) => e.kind === "thread") || v.project.goals.some((g) => g.motive) || v.events.some((e) => e.at <= at && e.fragment),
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
    graph(v, at, { add: add2, edge }) {
      const rows2 = stages(v, at);
      for (const id2 of new Set(rows2.map((r) => r.id))) {
        const steps = rows2.filter((r) => r.id === id2);
        const active2 = steps.find((s) => !s.intent.completed);
        const ref = add2(
          "motive",
          id2,
          id2,
          steps,
          steps.map((s) => s.goal).join(" \u2192 "),
          void 0,
          active2?.intent.state ?? "satisfied"
        );
        edge(add2("character", steps[0].actor), ref, "motivated");
        for (const [i, s] of steps.entries()) {
          const goal = "goal:" + s.goal;
          edge(ref, goal, "stage");
          edge(ref, add2("thread", s.thread), "storyline");
          if (i) edge("goal:" + steps[i - 1].goal, goal, "precedes");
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
      const goals2 = view2.project.goals.filter((g) => g.motive);
      const open2 = threads(view2);
      const reminder = open2.length ? [
        {
          priority: 94,
          text: "\u5DF2\u6709 " + open2.length + " \u6761\u6545\u4E8B\u7EBF\u3002\u68C0\u67E5\u6838\u5FC3\u95EE\u9898\u3001\u8C01\u80FD\u884C\u52A8\u548C\u5B9E\u9645\u540E\u679C\u3002\u540C\u671F\u53EF\u5404\u81EA\u7B49\u5F85\u3002\u4EC5\u65E7\u7A3F evolution.check \u4E3A\u771F\u4E14\u65E0\u5408\u7406\u8FDB\u5C55\u65F6\u586B pause\u3002"
        }
      ] : [];
      if (!goals2.length) return reminder;
      const done = new Set(
        view2.events.filter((e) => e.status === "success" && e.decision?.milestone).map((e) => e.goal)
      );
      return [
        {
          priority: 70,
          text: "\u52A8\u673A\u9636\u6BB5\u5B8C\u6210 " + done.size + "/" + goals2.length + "\uFF0C\u4E24\u523B\u5185\u5230\u671F\u4E14\u672A\u5B8C\u6210 " + goals2.filter((g) => !done.has(g.id) && g.until >= view2.through && g.until <= view2.through + 2).length + "\u3002\u53EF\u7528 world_query \u67E5\u8BE2 motive\u3002"
        },
        ...reminder
      ];
    },
    panels: [{ id: "storylines", placement: "timeline", title: "\u6545\u4E8B\u7EBF", order: 45, rows: lines }]
  };

  // src/plugins/geography.ts
  var name5 = id.max(80);
  var place = name5.refine((v) => v !== "\u5728\u9014", "\u5728\u9014\u662F\u4FDD\u7559\u72B6\u6001");
  var tick5 = external_exports.number().int().nonnegative().max(1e6);
  var journey = external_exports.object({
    id: name5,
    actor: name5,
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
  var key2 = (actor) => "\u4F4D\u7F6E/" + actor;
  var leave = (j) => "geography:" + j.id + ":depart";
  var arrive = (j) => "geography:" + j.id + ":arrive";
  function plans(p) {
    const pin = p.extensions?.geography;
    if (pin && pin.version !== version2) throw Error("\u884C\u7A0B\u63D2\u4EF6\u7248\u672C\u4E0D\u7B26");
    return pin ? routes.parse(pin.data) : [];
  }
  function allow(p, actor, ...values) {
    const k = key2(actor);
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
        if (!origin || origin.actor !== actor || origin.at !== 0 || !origin.sets?.[key2(actor)])
          throw Error("\u627E\u4E0D\u5230\u8BE5\u4EBA\u7269\u7684\u521D\u59CB\u4F4D\u7F6E " + actor);
        if (plans(p).some((j) => j.actor === actor)) throw Error("\u8BF7\u5148\u4FEE\u6B63\u8BE5\u4EBA\u7269\u7684\u884C\u7A0B " + actor);
        removeById(p.actions, id2);
        removeDomain(p, key2(actor));
      },
      journey: (p, id2) => {
        const list4 = plans(p);
        removeById(list4, id2);
        p.extensions.geography.data = list4;
      }
    },
    commands: {
      "position.put": operation(
        external_exports.object({ op: external_exports.literal("position.put"), actor: name5, location: place }).strict(),
        'position.put(actor,location) \u8BBE\u7F6E T0 \u521D\u59CB\u4F4D\u7F6E\u3002\u79FB\u9664\u7528 {op:"remove",type:"position",id:"\u4EBA\u7269ID"}\uFF0C\u5148\u5904\u7406\u8BE5\u4EBA\u7269\u884C\u7A0B\u3002',
        (p, c) => {
          allow(p, c.actor, c.location);
          const sets = { [key2(c.actor)]: c.location };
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
          const k = key2(j.actor);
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
        external_exports.object({ kind: external_exports.literal("arrived"), id: name5 }).strict(),
        "arrived(id) \u6838\u9A8C\u884C\u7A0B\u662F\u5426\u6210\u529F\u62B5\u8FBE",
        (v, c) => {
          const result2 = progress(v).find(({ j }) => j.id === c.id);
          return { ok: result2?.state === "\u5DF2\u62B5\u8FBE", actual: result2?.state ?? "\u672A\u5B89\u6392", source: result2?.event };
        }
      )
    },
    graph(v, at, { add: add2, edge }) {
      for (const { j, state, event } of progress(v, at)) {
        if (!event && at < v.through) continue;
        const ref = add2("journey", j.id, j.from + " \u2192 " + j.to, j, j.actor, j.depart, state);
        edge(add2("character", j.actor), ref, "travels");
        edge(ref, add2("location", j.from), "origin");
        edge(ref, add2("location", j.to), "destination");
        for (const id2 of [leave(j), arrive(j)]) edge(ref, "event:" + id2, "outcome");
      }
    },
    context({ view: view2 }) {
      const list4 = progress(view2);
      if (!list4.length) return [];
      return [
        {
          priority: 65,
          text: "\u884C\u7A0B\u5728\u9014 " + list4.filter((r) => r.state === "\u5728\u9014").length + "\uFF0C\u53D7\u963B " + list4.filter((r) => r.state === "\u53D7\u963B").length + "\u3002"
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
      const text3 = current2.status === "pending" ? "\u672C\u7248\u6709\u63D0\u6848\u5F85\u5BA1\uFF0C\u52FF\u91CD\u590D\u9001\u5BA1\u3002" : "\u672C\u7248\u6709\u9000\u56DE\u7A3F\u3002\u4FEE\u8BA2\u65F6\u770B world_read() \u7684 drafts \u548C feedback\u3002";
      return [{ priority: 95, text: text3 }];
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
      const text3 = [
        view2.waiting.length ? "\u5F85\u51B3\u884C\u52A8 " + view2.waiting.length + "\u3002" : "",
        occupations(view2.events, view2.through).length ? "\u53EF\u7528 world_query \u67E5\u8BE2 occupation \u67E5\u770B\u5F53\u524D\u4EBA\u7269\u548C\u8D44\u6E90\u5360\u7528\u3002" : ""
      ].join("");
      return text3 ? [{ priority: 80, text: text3 }] : [];
    },
    graph(view2, at, { add: add2, edge }) {
      const p = view2.project;
      const facts2 = snapshot({ ...view2, world: p.world, branch: p.branch }, at);
      for (const [key3, v] of facts2) add2("fact", key3, key3, v, String(v.value));
      const events = view2.events.filter((e) => e.at <= at);
      const projectEvent = authorEvent(events, p);
      for (const e of occupations(events, at)) {
        const hold = e.occupation;
        const ref = add2(
          "occupation",
          e.id,
          e.actor + " \xB7 " + (e.fragment?.title ?? e.id),
          { actor: e.actor, start: e.at, ...hold, spent: e.spent },
          "T" + e.at + " \u2013 T" + hold.until + " \xB7 " + hold.resources.join("\u3001"),
          e.at,
          "busy"
        );
        edge(add2("character", e.actor), ref, "occupied");
        edge(ref, "event:" + e.id, "start", e.id);
      }
      for (const e of events) {
        const projected = projectEvent(e);
        const messageIndices = e.messages.flatMap((m, i) => e.at + (m.delay ?? 0) <= at ? [i] : []);
        const ref = add2(
          "event",
          e.id,
          e.fragment?.title ?? e.decision?.rule ?? e.id,
          {
            ...projected,
            messages: messageIndices.map((i) => e.messages[i]),
            ...messageIndices.some((n, i) => n !== i) && { messageIndices }
          },
          e.fragment?.detail,
          e.at,
          e.status
        );
        for (const issue of e.issues)
          if (issue.kind === "busy" && issue.source) edge("event:" + issue.source, ref, "blocks", issue.source);
        for (const from of e.causes) edge("event:" + from, ref, "cause", ref);
        if (e.fragment?.origin) edge("event:" + e.fragment.origin, ref, "parallel", ref);
        for (const from of projected.informedBy) edge("event:" + from, ref, "observation", ref);
        for (const k of Object.keys(e.sets)) edge(ref, "fact:" + k, "writes", ref);
      }
      if (at === view2.through) {
        for (const action3 of p.actions) {
          const node = add2("action", action3.id, action3.fragment?.title ?? action3.id, action3, "", action3.at);
          edge(node, "event:" + action3.id, "outcome");
        }
        for (const [name6, values] of Object.entries(p.domains)) add2("domain", name6, name6, values);
      }
    },
    removals: {
      event: (p, id2) => removeById(p.actions, id2),
      domain: removeDomain
    },
    commands: {
      advance: operation(
        external_exports.object({ op: external_exports.literal("advance"), to: time2 }).strict(),
        "advance(to) \u771F\u6B63\u63A8\u8FDB\u8349\u7A3F\u4E16\u754C\u65F6\u523B\uFF0C\u665A\u4E8E\u6B64\u65F6\u523B\u7684 event.put \u53EA\u662F\u672A\u6765\u5B89\u6392",
        (p, op) => {
          if (op.to < p.horizon) throw Error("\u4E0D\u80FD\u5012\u9000\u6B63\u53F2\u65F6\u523B");
          p.horizon = op.to;
        }
      ),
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
          sets: external_exports.record(id, value2).optional(),
          failureSets: external_exports.record(id, value2).optional(),
          actor: id.nullable().optional(),
          at: time2.optional(),
          changes: fields.actions.element.omit({ id: true }).partial().strict().refine((c) => Object.keys(c).length > 0, "\u8BF7\u6307\u5B9A\u8981\u4FEE\u6539\u7684\u884C\u52A8\u5B57\u6BB5").optional(),
          relation: external_exports.tuple([id, id, id]).nullable().optional(),
          title: id.optional(),
          track: id.optional()
        }).strict().refine(
          (o) => Object.keys(o).length > 2,
          "\u8BF7\u6307\u5B9A sets\u3001failureSets\u3001at\u3001changes\u3001actor\u3001relation\u3001title \u6216 track"
        ),
        "event.patch(event,sets?,failureSets?,at?,changes?,actor?,relation?,title?,track?) \u8865\u6548\u679C\u7528\u9876\u5C42 sets \u6309\u952E\u5408\u5E76\uFF0C\u5931\u8D25\u6548\u679C\u7528 failureSets\uFF0C\u4FDD\u7559\u5176\u4ED6\u952E\u3002changes.sets \u6574\u7EC4\u66FF\u6362\u3002title \u4EC5\u6539\u5DF2\u6709\u7247\u6BB5\u6807\u9898\uFF0Ctrack \u6539\u6302\u6545\u4E8B\u7EBF\uFF0Crelation:null \u6E05\u9664\u573A\u666F\u5185\u7B80\u5199\u5173\u7CFB\u3002\u4E09\u8005\u5747\u4E0D\u80FD\u4E0E\u6574\u6BB5\u66FF\u6362 changes.fragment \u540C\u586B\u3002actor:null \u6E05\u9664\u884C\u52A8\u8005\u3002",
        (p, op) => {
          const a = p.actions.find((a2) => a2.id === op.event);
          if (!a) throw Error("\u627E\u4E0D\u5230\u9884\u8BBE\u4E8B\u4EF6 " + op.event);
          const patchFragment = op.relation !== void 0 || op.track !== void 0 || op.title !== void 0;
          if (op.changes) {
            if (op.at !== void 0 && op.changes.at !== void 0 || op.actor !== void 0 && op.changes.actor !== void 0 || patchFragment && op.changes.fragment)
              throw Error("\u8BF7\u52FF\u540C\u65F6\u5728 changes \u548C\u5916\u5C42\u586B\u5199\u540C\u4E00\u5B57\u6BB5");
            Object.assign(a, op.changes);
          }
          if (op.sets && op.changes?.sets || op.failureSets && op.changes?.onFailure)
            throw Error("\u6309\u952E\u8865\u5145\u7528 sets \u6216 failureSets\uFF0C\u52FF\u4E0E changes \u4E2D\u7684\u540C\u7EC4\u66FF\u6362\u5E76\u7528");
          if (op.sets) a.sets = { ...a.sets, ...op.sets };
          if (op.failureSets)
            a.onFailure = { ...a.onFailure, sets: { ...a.onFailure?.sets, ...op.failureSets } };
          if (op.at !== void 0) a.at = op.at;
          if (op.actor === null && (a.duration || a.response || a.expects || a.consume))
            throw Error("\u8BE5\u884C\u52A8\u9700\u8981\u884C\u52A8\u8005\uFF0C\u8BF7\u6307\u5B9A\u66FF\u4EE3\u4EBA\u7269\u6216\u7528 event.put \u6838\u5BF9\u6574\u6761\u5B9A\u4E49 " + op.event);
          if (op.actor === null) delete a.actor;
          else if (op.actor !== void 0) a.actor = op.actor;
          if (patchFragment) {
            if (!a.fragment) throw Error("\u4E8B\u4EF6\u6CA1\u6709\u7247\u6BB5\u3002\u8BF7\u6838\u5BF9 action:" + op.event + " \u540E\u7528 changes.fragment \u63D0\u4F9B\u5B8C\u6574\u7247\u6BB5\u3002");
            if (op.title !== void 0) a.fragment.title = op.title;
            if (op.relation === null) delete a.fragment.relation;
            else if (op.relation) a.fragment.relation = op.relation;
            if (op.track) a.fragment.track = op.track;
          }
        }
      ),
      "history.shift": operation(
        external_exports.object({
          op: external_exports.literal("history.shift"),
          events: external_exports.array(id).min(1).max(5e3).refine((v) => new Set(v).size === v.length, "\u884C\u52A8\u7F16\u53F7\u91CD\u590D"),
          by: external_exports.number().int().min(-1e6).max(1e6).refine((v) => v !== 0, "\u8BF7\u7ED9\u51FA\u975E\u96F6\u65F6\u5DEE")
        }).strict(),
        "history.shift(events:[\u884C\u52A8ID],by:\u5E26\u6B63\u8D1F\u53F7\u7684\u65F6\u5DEE) \u540C\u6B65\u5E73\u79FB\u6240\u9009\u884C\u52A8\u7684 at \u548C until\u3002\u76F8\u5BF9\u9001\u8FBE\u5EF6\u8FDF\u4E0D\u53D8\uFF0C\u7EDD\u5BF9\u951A\u70B9\u548C\u56DE\u5E94\u4F9D\u636E\u4E0D\u79FB\u52A8\u3002\u6309\u56DE\u6267\u590D\u67E5\u53D7\u5F71\u54CD\u7684\u540E\u6587\u3002",
        (p, op) => {
          const ids = new Set(op.events);
          for (const a of p.actions)
            if (ids.delete(a.id)) {
              a.at = time2.parse(a.at + op.by);
              if (a.until !== void 0) a.until = time2.parse(a.until + op.by);
            }
          if (ids.size) throw Error("\u672A\u767B\u8BB0\u7684\u884C\u52A8 " + [...ids].slice(0, 8).join("\u3001"));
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

  // src/knowledge/network.ts
  function network(view2, includeMentions = true) {
    const { project: p, through, events } = view2;
    const nodes = /* @__PURE__ */ new Map();
    const records = [];
    const assignments = [];
    const person = (actor) => "character:" + actor;
    const ensure = (ref, at, name6 = ref.slice(ref.indexOf(":") + 1), summary) => {
      if (at > through) return;
      const current3 = nodes.get(ref);
      if (!current3) nodes.set(ref, { ref, name: name6, at, summary });
      else current3.at = Math.min(current3.at, at);
    };
    const add2 = (row2) => {
      if (row2.at > through || row2.from === row2.to) return;
      ensure(row2.from, row2.at);
      ensure(row2.to, row2.at);
      records.push(row2.layer === "\u5173\u7CFB" && affiliation(row2) ? { ...row2, membership: true } : row2);
    };
    const names3 = /* @__PURE__ */ new Map();
    const entities = p.entities ?? [];
    for (const e of entities) {
      const ref = e.kind + ":" + e.id;
      ensure(ref, 0, e.name, e.summary);
      Object.assign(nodes.get(ref), {
        registered: true,
        profile: orderedProfile(e.profile),
        aliases: e.aliases
      });
      if (!includeMentions) continue;
      const parts = e.name.match(/^(.+?)[（(]([^）)]+)[）)]$/);
      for (const alias of [e.name, e.id, ...e.aliases ?? [], ...parts?.slice(1) ?? []]) {
        if (alias.length < 2 || /^\w+$/.test(alias) && alias !== e.name && !e.aliases?.includes(alias))
          continue;
        names3.set(alias, names3.has(alias) && names3.get(alias) !== ref ? null : ref);
      }
    }
    const byFirst = /* @__PURE__ */ new Map();
    for (const [name6] of names3) {
      const list4 = byFirst.get(name6[0]) ?? [];
      list4.push(name6);
      byFirst.set(name6[0], list4);
    }
    for (const list4 of byFirst.values()) list4.sort((a, b) => b.length - a.length);
    const mention = (text3, source, at, owner, event, passage2) => {
      const seen2 = /* @__PURE__ */ new Set();
      for (const part of text3.split(/[。！？!?\n]|\.(?=\s|$)/)) {
        let subject = owner;
        for (let i = 0; i < part.length; i++) {
          const word = byFirst.get(part[i])?.find((w) => part.startsWith(w, i));
          if (!word) continue;
          const ref = names3.get(word);
          i += word.length - 1;
          if (!ref) continue;
          if (!subject) {
            subject = ref;
            continue;
          }
          const pair = JSON.stringify([subject, ref]);
          if (ref === subject || seen2.has(pair)) continue;
          seen2.add(pair);
          add2({
            from: subject,
            to: ref,
            at,
            label: owner ? "\u63D0\u53CA" : "\u540C\u53E5\u51FA\u73B0",
            source,
            layer: "\u63D0\u53CA",
            event,
            ...passage2 && { passage: passage2 },
            detail: part.slice(Math.max(0, i - 120), i + 100)
          });
        }
      }
    };
    for (const e of entities) {
      if (!includeMentions) break;
      const ref = e.kind + ":" + e.id;
      if (e.summary) mention(e.summary, e.name, 0, ref);
      for (const [key3, value3] of Object.entries(e.profile ?? {}))
        if (typeof value3 === "string") mention(value3, e.name + " \xB7 " + key3, 0, ref);
    }
    for (const f of memberships(p)) {
      const to = "faction:" + f.id;
      ensure(to, 0, f.id, f.purpose);
      for (const m of f.members) {
        const row2 = { from: person(m.actor), to, at: m.at, layer: "\u4EFB\u804C", label: m.role, source: f.id };
        add2(row2);
        add2({ ...row2, at: m.until + 1, ended: true });
      }
    }
    const attached = /* @__PURE__ */ new Map();
    for (const r of p.relations ?? []) {
      if (!r.event) add2({ ...r, at: 0, layer: "\u5173\u7CFB", source: "\u521D\u59CB\u8BBE\u5B9A" });
      else {
        if (!attached.has(r.event)) attached.set(r.event, []);
        attached.get(r.event).push(r);
      }
    }
    const registered = new Set(entities.map((e) => e.kind + ":" + e.id));
    const tracks = threadNames(p);
    const scripts = beatsBySource(p);
    const current2 = /* @__PURE__ */ new Map();
    for (const e of events) {
      const at = e.at, event = e.id, source = scripts.get(event)?.[0]?.title ?? e.fragment?.title ?? event;
      if (at > through) continue;
      if (e.actor) ensure(person(e.actor), at);
      for (const [fact, value3] of Object.entries(e.sets)) {
        const position2 = fact.startsWith("\u4F4D\u7F6E/");
        if (!position2 && !fact.startsWith("\u6301\u6709/")) continue;
        assignments.push({ fact, value: value3, event, at });
        const id2 = fact.slice(3);
        const prior = current2.get(fact);
        const layer = position2 ? "\u4F4D\u7F6E" : "\u6301\u6709";
        const owner = typeof value3 === "string" ? value3 : "";
        const from = position2 ? person(id2) : owner.startsWith("faction:") ? owner : person(owner);
        const to = position2 ? "location:" + owner : "object:" + id2;
        if (prior && prior.from === from && prior.to === to) continue;
        if (prior) {
          add2({ ...prior, fact, event, source, at, ended: true });
          current2.delete(fact);
        }
        if (!owner || position2 && owner === "\u5728\u9014" || !registered.has(from) || !registered.has(to)) continue;
        const row2 = { from, to, layer, label: position2 ? "\u4F4D\u4E8E" : "\u6301\u6709" };
        current2.set(fact, row2);
        add2({ ...row2, fact, event, source, at });
      }
      const beats = scripts.get(e.id);
      const links = beats ? new Set(beats.flatMap((b) => b.threads)) : [tracks.resolve(e.fragment?.track)];
      for (const thread of links)
        if (thread && thread !== "\u6B63\u6587" && e.actor && registered.has(person(e.actor))) {
          add2({
            from: person(e.actor),
            to: "thread:" + thread,
            layer: "\u53C2\u4E0E",
            label: "\u53C2\u4E0E\u8FC7",
            at,
            event,
            source
          });
        }
      for (const beat2 of beats ?? [])
        for (const t of beat2.threads)
          if (t !== "\u6B63\u6587") {
            for (const part of sceneParticipants(beat2, event))
              if (part.ref !== person(e.actor ?? ""))
                add2({ from: part.ref, to: "thread:" + t, at, layer: "\u53C2\u4E0E", label: part.role, source, event });
            if (beat2.place)
              add2({ from: beat2.place, to: "thread:" + t, at, layer: "\u53C2\u4E0E", label: "\u4E8B\u53D1\u5730\u70B9", source, event });
          }
      const r = e.status === "success" ? e.fragment?.relation : void 0;
      if (r)
        add2({
          from: person(r[0]),
          to: person(r[1]),
          label: r[2],
          layer: "\u5173\u7CFB",
          at,
          source,
          event,
          detail: e.fragment?.detail
        });
      if (e.status === "success")
        for (const relation2 of attached.get(event) ?? []) add2({ ...relation2, at, layer: "\u5173\u7CFB", source });
      if (includeMentions && e.fragment?.detail)
        mention(e.fragment.detail, source, at, e.actor ? person(e.actor) : void 0, event);
      for (const m of e.messages) {
        const delivered = at + (m.delay ?? 0);
        if (delivered > through) continue;
        const common = { from: person(m.to), at: delivered, event, source: m.via, detail: m.memory?.note };
        ensure(common.from, delivered);
        const trust2 = m.memory?.trust, attitude = m.memory?.attitude;
        if (trust2)
          add2({ ...common, to: person(trust2.person), layer: "\u4FE1\u4EFB", delta: trust2.delta, label: "\u4FE1\u4EFB" });
        if (attitude)
          for (const [aspect, value3] of Object.entries(attitude.aspects))
            add2({
              ...common,
              to: person(attitude.person),
              layer: "\u6001\u5EA6",
              aspect,
              value: value3,
              label: aspect + " \xB7 " + value3
            });
      }
    }
    if (includeMentions && names3.size) {
      const occurred = passageTimes(view2);
      p.passages.forEach((page, index) => {
        const at = occurred.get(page.id);
        if (at !== void 0)
          mention(page.text, "\u6B63\u6587 \xB7 \u7B2C " + (index + 1) + " \u6BB5", at, void 0, page.event, page.id);
      });
    }
    records.sort((a, b) => a.at - b.at);
    const opinions2 = /* @__PURE__ */ new Map();
    for (const row2 of records) {
      if (row2.layer !== "\u6001\u5EA6") continue;
      const key3 = JSON.stringify([row2.from, row2.to, row2.aspect]);
      const prior = opinions2.get(key3);
      if (prior?.at === row2.at && (prior.conflict || prior.value !== row2.value)) row2.conflict = true;
      opinions2.set(key3, row2);
    }
    const times = [.../* @__PURE__ */ new Set([0, through, ...events.map((e) => e.at), ...records.map((e) => e.at)])].sort(
      (a, b) => a - b
    );
    const series = stateSeries(view2);
    const entries = [...nodes.values()].map((n) => projectState(n, series.get(n.ref), through));
    return {
      nodes: entries,
      records,
      assignments,
      times,
      through,
      ...series.size && { timelines: [...series] }
    };
  }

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
  var batchRelationId = (id2, index) => id2 + "#" + (index + 1);
  function rows(batch) {
    const { op: _, id: id2, to, replaces: __, ...fields5 } = batch;
    return to.map((target, i) => ({ ...fields5, id: batchRelationId(id2, i), to: target }));
  }
  function applyRelations(p, batch) {
    const list4 = p.relations ??= [];
    const known = new Set(list4.map((r) => r.id));
    const items = rows(batch);
    for (const row2 of items) if (known.has(row2.id)) throw Error("\u5173\u7CFB\u7F16\u53F7\u5DF2\u7528 " + row2.id + "\uFF0C\u8BF7\u66F4\u6362\u6279\u6B21 id");
    list4.push(...items);
  }

  // src/project/consolidate.ts
  function consolidate(p, from, into, prefer) {
    const find = (ref) => p.entities?.find((e) => e.kind + ":" + e.id === ref);
    const a = find(from), b = find(into);
    if (!a || !b || a === b || a.kind !== b.kind) throw Error("\u5408\u5E76\u9700\u8981\u4E24\u4E2A\u540C\u7C7B\u3001\u4E0D\u540C\u7684\u5DF2\u767B\u8BB0\u6863\u6848");
    const conflicts = [];
    const profile2 = profileFor(b.kind, b.profile);
    for (const [key3, value3] of Object.entries(a.profile ?? {})) {
      if (value3 === unknownField) continue;
      const clash = Object.hasOwn(profile2, key3) && profile2[key3] !== value3 && profile2[key3] !== unknownField;
      if (clash && !prefer) conflicts.push(key3);
      if (!clash || prefer === "from") profile2[key3] = value3;
    }
    if (a.summary && b.summary && a.summary !== b.summary && !prefer) conflicts.push("\u7B80\u4ECB");
    if (conflicts.length)
      throw Error("\u6863\u6848\u5B57\u6BB5\u51B2\u7A81 " + conflicts.join("\u3001") + "\u3002\u53EF\u540C\u6279\u9010\u9879\u4FEE\u6B63\uFF0C\u6216\u660E\u786E prefer \u4E3A from \u6216 into\u3002");
    b.profile = profile2;
    if (a.summary && (!b.summary || prefer === "from")) b.summary = a.summary;
    b.aliases = [.../* @__PURE__ */ new Set([...b.aliases ?? [], a.name, ...a.aliases ?? []])].filter((n) => n !== b.name);
    for (const r of p.relations ?? []) {
      if (r.from === from) r.from = into;
      if (r.to === from) r.to = into;
    }
    for (const c of p.claims ?? []) {
      if (c.about?.includes(from)) c.about = [...new Set(c.about.map((v) => v === from ? into : v))];
      for (const item of [...c.supports ?? [], ...c.counters ?? []])
        if ("ref" in item && item.ref === from) item.ref = into;
    }
    p.entities = p.entities.filter((e) => e !== a);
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
      ...view2.project.stateBindings?.length ? [
        {
          priority: 94,
          text: "\u7EED\u5199\u524D\u7528 world_read({refs,at,draft}) \u67E5\u5F53\u65F6\u7684 profile \u4E0E state \u6765\u6E90\u3002\u65B0\u53D8\u5316\u5199\u65B0\u4E8B\u4EF6\uFF0C\u6F0F\u8BB0\u8865\u5F53\u65F6\u884C\u52A8\uFF0C\u52FF\u91CD\u590D\u6539\u6863\u3002\u6309 consequences \u6838\u5BF9\u88AB\u4F5C\u7528\u8005\u548C\u7269\u54C1\u3002"
        }
      ] : [],
      ...(view2.project.entities?.length ?? 0) > 1 ? [
        {
          priority: 92,
          text: "\u573A\u666F\u6216\u6539\u6863\u4F9D\u8D56\u73B0\u72B6\u65F6\u7528 world_read({related:[\u5B8C\u6574\u5F15\u7528]}) \u4E00\u6B21\u67E5\u591A\u65B9\u548C\u7269\u54C1\u9650\u5236\uFF0C\u4FEE\u8BA2\u52A0 draft\u3002\u660E\u786E\u8054\u7CFB\u7528 relation.put\uFF0C\u540C\u540D\u4E14\u9010\u9879\u6709\u4F9D\u636E\u624D\u7528 relation.batch\u3002\u96B6\u5C5E\u6807 membership:true\u3002\u63D0\u53CA\u53EA\u4F9B\u6838\u5BF9\u3002\u4EBA\u7269\u6240\u77E5\u53E6\u67E5 actor\u3002"
        }
      ] : [],
      ...view2.project.goals.length ? [{ priority: 45, text: `\u4EBA\u7269\u76EE\u6807 ${view2.project.goals.length}\u3002` }] : []
    ],
    graph(view2, at, { add: add2, edge }) {
      const p = view2.project;
      const read6 = stateReader(view2, at);
      for (const e of p.entities ?? []) {
        const entry = read6(e);
        const ref = add2(e.kind, e.id, e.name, entry, e.summary);
        for (const item of entry.state ?? [])
          if ("source" in item) edge(ref, "fact:" + item.key, "state", "event:" + item.source);
      }
      const character = (name6) => add2("character", name6);
      const events = view2.events.filter((e) => e.at <= at);
      const occurred = new Map(events.filter((e) => e.status === "success").map((e) => [e.id, e.at]));
      for (const r of p.relations ?? []) {
        if (r.event && !occurred.has(r.event)) {
          if (at === view2.through)
            add2("relation", r.id, r.label, r, r.from + " \u2192 " + r.to, void 0, "inactive");
          continue;
        }
        const ref = add2(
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
        if (e.fragment) edge(ref, add2("thread", e.fragment.track), "thread", ref);
        const rel = e.fragment?.relation;
        if (rel) {
          const [a, b, kind] = rel;
          edge(character(a), character(b), kind, ref);
          for (const name6 of [a, b]) edge(ref, character(name6), "participant", ref);
        }
        e.messages.forEach((m, i) => {
          const t = e.at + (m.delay ?? 0);
          if (t > at) return;
          edge(ref, character(m.to), "informs", ref);
          if (m.memory) {
            const mem = add2("memory", e.id + ":" + i, m.via, m.memory, m.memory.note, t);
            edge(ref, mem, "delivered", ref);
            edge(character(m.to), mem, "remembers", ref);
            if (m.memory.trust) edge(mem, character(m.memory.trust.person), "trust", ref);
          }
        });
      }
      for (const g of p.goals) {
        if (g.at > at) continue;
        const intent = goalProgress(p, events, g, at);
        const ref = add2("goal", g.id, g.id, { ...g, intent }, intent.steps.join(" \u2192 "), g.at, intent.state);
        edge(character(g.actor), ref, "pursues");
      }
      for (const rule2 of p.rules) edge(character(rule2.actor), add2("rule", rule2.id, rule2.id, rule2), "can");
      for (const e of events) if (e.goal) edge("goal:" + e.goal, "event:" + e.id, "attempt", "event:" + e.id);
    },
    removals: {
      entity: removeEntity,
      relation: (p, id2) => removeById(p.relations ?? [], id2),
      goal: (p, id2) => removeById(p.goals, id2),
      rule: (p, id2) => removeById(p.rules, id2)
    },
    commands: {
      "state.bind": operation(
        stateBinding.omit({ archived: true, attribute: true }).extend({
          op: external_exports.literal("state.bind"),
          attribute: id.optional(),
          values: fields2.domains.valueSchema.optional()
        }).strict(),
        "state.bind(ref,field,key,values?,aliases?,ordered?,attribute?) \u5C06\u672C\u4E66\u5355\u503C\u6863\u6848\u5B57\u6BB5\u7ED1\u5B9A\u4E8B\u5B9E\uFF0C\u5DF2\u6709\u503C\u57DF\u7701\u7565 values\u3002attribute \u9ED8\u8BA4 field\uFF0C\u540C\u7C7B\u540C\u7F16\u53F7\u6CBF\u7528\u522B\u540D\u53CA\u6709\u5E8F\u503C\u57DF\u3002ordered:true \u6309\u503C\u57DF\u6392\u5E8F\uFF0C\u53EF\u964D\u9636\u3002\u663E\u5F0F\u522B\u540D\u53CA\u540C\u540D\u65E7\u8D44\u6599\u6536\u5B58\uFF0C\u4E0D\u63A8\u65AD\u521D\u503C\u3002\u521D\u503C\u4E0E\u53D8\u5316\u7528\u4E8B\u4EF6 sets\uFF0C\u67E5 world_read({refs,at,draft}) \u7684 state\u3002",
        (p, { op: _, values, attribute, ...b }) => bindState(p, { ...b, attribute: attribute ?? b.field }, values)
      ),
      "state.unbind": operation(
        external_exports.object({ op: external_exports.literal("state.unbind"), ref: stateBinding.shape.ref, key: id }).strict(),
        "state.unbind(ref,key) \u89E3\u9664\u6307\u5B9A\u7ED1\u5B9A\u5E76\u8FD8\u539F\u65E7\u6863\u8D44\u6599\uFF0C\u4FDD\u7559\u503C\u57DF\u548C\u6240\u6709\u4E8B\u4EF6\u3002\u4EC5\u7528\u4E8E\u6574\u7406\u8D44\u6599\u3002",
        (p, c) => unbindState(p, c.ref, c.key)
      ),
      "relation.batch": operation(
        relationBatch,
        "\u6279\u91CF\u524D\u9010\u9879\u6838\u5BF9\u72EC\u7ACB\u4F9D\u636E\u3002\u5171\u540C\u51FA\u73B0\u5728\u6E05\u5355\u6216\u9002\u7528\u540C\u4E00\u901A\u5219\u53EA\u9700\u8BB0\u5728\u6863\u6848\u6216\u4E16\u754C\u89C2\u4E2D\u3002relation.batch(id,from,to:[\u5B8C\u6574\u5F15\u7528],label,membership?,event?,replaces?,ended?) \u4E00\u6B21\u7ED9\u540C\u4E00\u8D77\u70B9\u767B\u8BB0 1\u201340 \u6761\u540C\u540D\u8054\u7CFB\u3002\u7F16\u53F7\u4E3A\u6279\u6B21id#1\u3001#2 \u7B49\u3002\u6539\u5199\u987B\u7528\u65B0\u6279\u6B21\u3001\u6210\u529F\u4E8B\u4EF6\u548C replaces \u539F\u5173\u7CFB\u540D\uFF0C\u89E3\u9664\u7528\u65B0\u6279\u6B21\u3001\u6210\u529F\u4E8B\u4EF6\u3001\u539F label \u548C ended:true\u3002\u6574\u6279\u6838\u5BF9\uFF0C\u4EFB\u4F55\u51B2\u7A81\u90FD\u4E0D\u4FDD\u5B58\u3002",
        applyRelations
      ),
      "relation.put": operation(
        external_exports.object({ op: external_exports.literal("relation.put"), item: relation }).strict(),
        relationGuide + stockGuide + 'relation.put(item:{id,from:"character:\u4EBA\u7269ID",to:"faction:\u52BF\u529BID",label:"\u6210\u5458",membership:true,event?,ended?}) \u4E24\u7AEF\u53EF\u4E3A\u4EFB\u610F\u5DF2\u5EFA\u6863\u5B9E\u4F53\u3002\u53EF\u5206\u522B\u767B\u8BB0\u591A\u4E2A\u660E\u786E\u5F52\u5C5E\u3002\u521D\u59CB\u5173\u7CFB\u7701\u7565 event\u3002\u53D8\u5316\u7528\u65B0 id \u7ED1\u5B9A\u6210\u529F\u4E8B\u4EF6\uFF0C\u540C\u65B9\u5411\u6700\u65B0\u72B6\u6001\u751F\u6548\uFF0C\u5267\u60C5\u4E2D\u89E3\u9664\u52A0 ended:true\u3002\u7EA0\u6B63\u8BEF\u5F55\u7528 {op:"remove",type:"relation",id:"\u8BB0\u5F55ID"}\uFF0C\u53EF\u80FD\u6062\u590D\u524D\u4E00\u6761\u5173\u7CFB\u3002',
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
        'entity.patch(ref,name?,aliases?,summary?,profile?) \u6309\u5B8C\u6574\u5F15\u7528\u5C40\u90E8\u66F4\u6B63\u9759\u6001\u8D44\u6599\uFF0C\u5982 {op:"entity.patch",ref:"character:lin",profile:{\u7C4D\u8D2F:"\u6D77\u5DDE",\u65E7\u79F0:null}}\u3002\u5267\u60C5\u53D8\u5316\u7528 state.bind \u4E0E\u4E8B\u4EF6\u3002\u53EA\u6539\u6307\u5B9A\u9879\uFF0Cnull \u53EA\u53EF\u79FB\u9664\u6269\u5C55\u5B57\u6BB5\u3002\u59D3\u540D\u66F4\u6539\u4E0D\u6539\u5F15\u7528\u3002',
        (p, op) => {
          const old = p.entities?.find((e) => e.kind + ":" + e.id === op.ref);
          if (!old) throw Error("\u627E\u4E0D\u5230\u6863\u6848 " + op.ref + "\uFF0C\u6D3E\u751F\u8282\u70B9\u8BF7\u5148\u7528\u539F id \u5EFA\u6863");
          const { op: _, ref, profile: patch, ...fields5 } = op;
          const profile2 = profileFor(old.kind, old.profile);
          for (const [key3, value3] of Object.entries(patch ?? {})) {
            if (value3 === null) delete profile2[key3];
            else profile2[key3] = value3;
          }
          Object.assign(old, entity.parse({ ...old, ...fields5, profile: profile2 }));
        }
      ),
      "entity.merge": operation(
        external_exports.object({
          op: external_exports.literal("entity.merge"),
          from: external_exports.string().regex(entityRef),
          into: external_exports.string().regex(entityRef),
          prefer: external_exports.enum(["from", "into"]).optional()
        }).strict(),
        "entity.merge(from,into,prefer?) \u5408\u5E76\u540C\u7C7B\u91CD\u590D\u6863\u6848\uFF0C\u4FDD\u7559 into \u7F16\u53F7\u4E0E\u540D\u79F0\uFF0C\u8FC1\u79FB\u522B\u540D\u3001\u5173\u7CFB\u3001\u9648\u8FF0\u5F15\u7528\u3002\u51B2\u7A81\u8BF7\u660E\u786E prefer:from|into \u6216\u5148\u9010\u9879\u4FEE\u6B63\u3002\u4E0D\u4F1A\u6697\u6539\u5386\u53F2\u3002",
        (p, op) => consolidate(p, op.from, op.into, op.prefer)
      ),
      "relation.patch": operation(
        external_exports.object({
          op: external_exports.literal("relation.patch"),
          id,
          changes: relation.omit({ id: true }).partial().extend({ event: id.nullable().optional() }).strict().refine((c) => Object.keys(c).length > 0, "\u7F3A\u5C11\u5173\u7CFB\u4FEE\u6539\u5B57\u6BB5")
        }).strict(),
        "relation.patch(id,changes:{from?,to?,label?,membership?,event?,ended?}) \u53EA\u6539\u6307\u5B9A\u5B57\u6BB5\u3002event:null \u89E3\u9664\u4E8B\u4EF6\u4F9D\u636E\u3002\u53EF\u4E0E entity.put \u540C\u6279\u62C6\u5206\u8BEF\u5408\u5E76\u7684\u5173\u7CFB\u3002",
        (p, op) => {
          const r = p.relations?.find((r2) => r2.id === op.id);
          if (!r) throw Error("\u672A\u767B\u8BB0\u5173\u7CFB relation:" + op.id);
          const { event, ...fields5 } = op.changes;
          Object.assign(r, fields5);
          if (event === null) delete r.event;
          else if (event !== void 0) r.event = event;
        }
      ),
      "message.add": operation(
        external_exports.object({
          op: external_exports.literal("message.add"),
          event: id,
          message: fields2.actions.element.shape.messages.unwrap().element
        }).strict(),
        "message.add(event,message:{to,via,delay?,citation?,believes?,memory?:{note,attitude?:{person,aspects:{\u7EF4\u5EA6:\u6587\u5B57\u6216\u6570\u503C\u6216\u5E03\u5C14}},trust?}}) citation \u662F\u53EF\u544A\u77E5\u6536\u4EF6\u4EBA\u7684\u7F72\u540D",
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
        external_exports.object({ op: external_exports.literal("goal.put"), item: goalSpec }).strict(),
        "goal.put(item:{id,actor,at,until,target,priority?,trigger?,withdraw?,trust?,paused?,motive?:{id,stage,thread}}) \u540C\u4E00\u52A8\u673A\u4ECE\u9636\u6BB5 1 \u8FDE\u7EED\u7F16\u53F7",
        (p, op) => {
          put(p.goals, op.item, byId);
        }
      ),
      "rule.put": operation(
        external_exports.object({ op: external_exports.literal("rule.put"), item: fields2.rules.element }).strict(),
        "rule.put(item:{id,actor,needs,sets,duration?,produce?,interruptWhen?,consume?,uses?,cost?,...}) \u4EC5\u5B9A\u4E49\u4EBA\u7269\u4E3A\u8FBE\u6210\u76EE\u6807\u53EF\u9009\u7684\u884C\u52A8\u3002needs/sets \u4E3A\u5DF2\u5B9A\u4E49\u7684\u5C5E\u6027\u503C\uFF0C\u5982 {\u706F\u4EAE:true}\u3002duration \u4E3A\u8017\u65F6\uFF0CinterruptWhen \u9700\u642D\u914D duration \u4E14\u683C\u5F0F\u540C needs\u3002\u8BF4\u660E\u6587\u5B57\u7528 fragment:{title,track,detail}\u3002cost \u4EC5\u5F71\u54CD\u9009\u8DEF\u3002\u53EF\u9009 offer:{via,label,aim?} \u7ED9\u573A\u5916\u4EBA\u7269\u5728\u6536\u5230\u8BE5\u6E20\u9053\u6D88\u606F\u65F6\u9009\u62E9\u5373\u65F6\u884C\u52A8\u3002label \u4E0E aim \u53EA\u80FD\u542B\u672C\u4EBA\u53EF\u77E5\u5185\u5BB9\uFF0C\u987B\u4F5C\u8005\u91C7\u7EB3\u89C4\u5219\u5E76\u53E6\u884C\u5F00\u542F\u59D4\u6D3E",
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

  // src/plugins/narrative.ts
  var fields3 = schema.shape;
  var reference = external_exports.object({ passage: id, quote: external_exports.string().min(1), version: id.optional() }).strict();
  var passageCheck = external_exports.object({
    kind: external_exports.literal("passage"),
    id: id.optional(),
    unit: id.optional(),
    work: external_exports.literal("main").optional(),
    after: fields3.horizon.optional(),
    contains: external_exports.string().min(1).optional(),
    excludes: external_exports.string().min(1).optional()
  }).strict().refine(
    (c) => [c.id, c.unit, c.work].filter(Boolean).length === 1,
    '\u8BF7\u9009\u62E9\u6BB5\u843D id\u3001\u4E3B\u624B\u7A3F\u5355\u5143 unit \u6216 work:"main" \u4E4B\u4E00'
  ).refine((c) => c.after === void 0 || c.work === "main", 'after \u4EC5\u7528\u4E8E work:"main"').refine((c) => c.contains !== void 0 || c.excludes !== void 0, "\u8BF7\u7ED9\u51FA contains \u6216 excludes");
  function checkPassage(view2, { id: id2, unit: unit2, work: work2, after, contains, excludes }) {
    const p = view2.project;
    const scope = work2 ? "\u4E3B\u624B\u7A3F\u8BFB\u8005\u7248" : id2 ? "\u6BB5\u843D " + id2 : "\u4E3B\u624B\u7A3F\u5355\u5143 " + unit2;
    const missing = { ok: false, state: "missing-target", reason: scope + " \u7F3A\u5C11\u6B63\u6587\uFF0C\u8BF7\u5148\u6838\u5BF9\u76EE\u6807\u548C\u4EA4\u4ED8\u5185\u5BB9" };
    let pages;
    if (work2) {
      pages = publishedPages(p);
      if (after !== void 0) {
        const times = passageTimes(view2);
        pages = pages.filter((page) => (times.get(page.id) ?? -1) > after);
      }
    } else {
      const ids = id2 ? [id2] : p.works?.find((w) => w.id === "main")?.units.find((u) => u.id === unit2)?.result?.pages;
      if (!ids?.length) return missing;
      const targets = new Set(ids);
      pages = p.passages.filter((page) => targets.has(page.id));
      if (pages.length !== targets.size) return missing;
    }
    if (!pages.length || pages.some((page) => !page.text.trim())) return missing;
    const conflict = excludes && pages.find((page) => page.text.includes(excludes) || work2 && page.chapter?.includes(excludes));
    if (conflict)
      return {
        ok: false,
        state: "excluded-text",
        evidence: "passage:" + conflict.id,
        reason: "\u6BB5\u843D " + conflict.id + (work2 && conflict.chapter?.includes(excludes) ? " \u7684\u7AE0\u540D" : "") + " \u51FA\u73B0\u4E86\u8981\u6C42\u6392\u9664\u7684\u5B57\u53E5"
      };
    if (contains && !pages.some((page) => page.text.includes(contains)))
      return { ok: false, state: "missing-text", reason: scope + " \u672A\u627E\u5230\u8981\u6C42\u4FDD\u7559\u7684\u5B57\u53E5" };
    return { ok: true };
  }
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
        text: "\u672B\u7AE0 " + (chapter?.characters ?? 0) + " \u5B57\u3002\u9ED8\u8BA4\u63A5\u5199\u3002\u8981\u6C42\u5206\u7AE0\u65F6\u5728\u5404\u7AE0\u9996\u573A\u6307\u5B9A\u4E0D\u540C\u7684 chapter\uFF0C\u6309 writing.newChapters \u6838\u5BF9\u3002\u672A\u6307\u5B9A\u7BC7\u5E45\u65F6\u53EF\u53C2\u8003\u6BCF\u7AE0 2500\u20134000 \u5B57\u3002"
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
    graph(view2, at, { add: add2, edge }) {
      const byEvent = new Map(view2.events.map((e) => [e.id, e]));
      const p = view2.project;
      for (const t of p.passages) {
        const e = byEvent.get(t.event);
        if (!e || e.at > at) continue;
        const ref = add2("passage", t.id, t.chapter ?? t.id, t, t.text, e.at);
        edge("event:" + t.event, ref, "scene");
        if (t.chapter) edge(add2("chapter", t.chapter), ref, "contains");
      }
      if (at === view2.through) {
        p.promises.forEach((q, i) => {
          const state = view2.review.promises[i]?.state;
          const ref = add2("promise", q.id ?? "@" + i, q.question, q, "", void 0, state);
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
          const pages = op.paragraphs.map((text3, i) => {
            const id2 = op.id + "-" + (i + 1);
            if (used.has(id2)) throw Error("\u6BB5\u843D " + id2 + " \u5DF2\u5B58\u5728\uFF0C\u8BF7\u4E3A\u65B0\u573A\u666F\u6362\u4E00\u4E2A id");
            return { id: id2, chapter, version: version3, text: text3, event, reveals: [] };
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
          const action3 = p.actions.find((a) => a.id === op.event);
          if (!action3?.fragment || !p.passages.some((page) => page.event === op.event))
            throw Error("\u672A\u627E\u5230\u5173\u8054\u6B63\u6587\u7684\u573A\u666F\u6458\u8981 " + op.event + "\uFF0C\u8BF7\u6838\u5BF9\u4E8B\u4EF6 ID");
          action3.fragment.detail = op.detail;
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
              ...old?.event === event && old.outcome && { outcome: old.outcome },
              reveals: op.reveals ?? old?.reveals ?? []
            },
            byId
          );
        }
      )
    },
    checks: {
      chapters: condition(
        external_exports.object({
          kind: external_exports.literal("chapters"),
          after: fields3.horizon.optional(),
          count: external_exports.number().int().min(1)
        }).strict(),
        "chapters(count,after?) \u4E3B\u624B\u7A3F\u8BFB\u8005\u7248\u7684\u786E\u5207\u7AE0\u6570\u3002\u7701\u7565 after \u9A8C\u5168\u4E66\uFF0C\u7ED9\u8D77\u7A3F\u65F6\u6B63\u53F2 horizon \u5219\u53EA\u6570\u6B64\u540E\u5F00\u7BC7\u7684\u7AE0\u3002\u76F8\u90BB\u540C\u540D\u6BB5\u7B97\u4E00\u7AE0\uFF0C\u4E0D\u8BA1\u9636\u6BB5\u7A3F\u3002",
        (view2, c) => {
          const actual = countChapters(view2, c.after);
          const ok = actual === c.count;
          return {
            ok,
            actual,
            ...!ok && {
              reason: (c.after === void 0 ? "\u4E3B\u624B\u7A3F\u5171" : "T" + c.after + " \u540E\u65B0\u5F00") + actual + " \u7AE0\uFF0C\u8981\u6C42 " + c.count + ' \u7AE0\u3002\u6838\u5BF9\u5206\u7AE0\u4E0E\u6210\u7A3F\u3002\u76F8\u90BB\u540C\u540D\u6BB5\u4F1A\u8FDE\u8BFB\uFF0C\u9636\u6BB5\u7A3F\u4E0D\u8BA1\u3002\u53EA\u6539\u6574\u573A\u7AE0\u540D\u53EF\u7528 {op:"work.write",unit,chapter}\uFF0C\u65E0\u9700\u91CD\u5199\u6B63\u6587\u3002'
            }
          };
        }
      ),
      scenes: condition(
        external_exports.object({
          kind: external_exports.literal("scenes"),
          work: id.optional(),
          after: fields3.horizon,
          count: external_exports.number().int().min(1).max(8)
        }).strict(),
        "scenes(after,count,work?) \u7EA6\u5B9A\u6700\u4F4E\u573A\u6570\u65F6\u4F7F\u7528\u3002after \u586B\u8D77\u7A3F\u65F6\u6B63\u53F2 horizon\uFF0C\u6309\u6B64\u540E\u9009\u5B9A\u624B\u7A3F\u7684\u5DF2\u5199\u573A\u6B21\u8BA1\u6570\uFF0C\u542B\u5267\u672C\u4E2D\u6709\u4F9D\u636E\u7684\u5931\u8D25\u573A\u6B21\u3002\u591A\u6BB5\u4ECD\u7B97\u4E00\u573A\uFF0C\u4E0D\u8BA1\u65E0\u6B63\u6587\u7684\u573A\u5916\u884C\u52A8\u3002",
        (view2, c) => {
          const actual = countScenes(view2, c.after, c.work);
          return {
            ok: actual >= c.count,
            actual,
            ...actual < c.count && {
              reason: "\u8FD8\u5DEE " + (c.count - actual) + " \u573A\u6B63\u6587\u3002\u7528\u6700\u65B0 draft \u7EE7\u7EED\u5199\u4F5C\uFF0C\u65E0\u9700\u4E2D\u9014\u9001\u5BA1\u3002"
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
        passageCheck,
        'passage(id \u6216 unit \u6216 work:"main", contains?, excludes?, after?) \u6307\u5B9A\u6BB5\u843D\u3001\u4E3B\u7A3F\u5355\u5143\u6216\u4E3B\u7A3F\u8BFB\u8005\u7248\u3002\u540E\u8005\u53EF\u52A0 after \u53EA\u67E5\u6B64\u65F6\u523B\u4E4B\u540E\u7684\u6B63\u6587\u3002contains \u81F3\u5C11\u4E00\u6BB5\u5305\u542B\u539F\u6587\uFF0Cexcludes \u5404\u6BB5\u5747\u4E0D\u542B\u539F\u6587\uFF0C\u8BFB\u8005\u7248\u540C\u65F6\u6392\u9664\u7AE0\u540D\u4E2D\u7684\u539F\u8BCD\u3002\u9010\u6BB5\u9010\u5B57\u5339\u914D\uFF0C\u76EE\u6807\u7F3A\u5931\u4E0D\u901A\u8FC7\u3002',
        checkPassage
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
    graph(view2, at, { add: add2, edge }) {
      const p = view2.project;
      if (at === view2.through) {
        p.assets.forEach((asset, i) => {
          const ref = add2("asset", assetId(asset, i), asset.name, asset);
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
    evidence,
    perspectivesDomain,
    responses,
    characters,
    narrative,
    script,
    ...[novel, comic, screenplay, shootingBoard].map(
      (m) => ({
        id: m.id,
        workModules: m === shootingBoard ? [m, storyboard] : [m],
        appliesTo: (v) => !!v.project.works?.some((w) => w.module === m.id)
      })
    ),
    assets,
    tasks,
    workbench,
    geography,
    society,
    storylines,
    agency,
    diplomacy,
    surety,
    practices,
    opportunities,
    routines
  ];
  var defaults = new Registry(builtin);

  // src/project/schema.ts
  function scenario(project2, registry = defaults) {
    const { world, branch, domains, actions, goals: goals2, rules, extensions: extensions2 = {} } = project2;
    const extra = Object.keys(extensions2).sort().flatMap((key3) => {
      const pin = extensions2[key3], provider = registry.domains.find((d) => d.id === key3)?.simulation;
      if (!provider || provider.version !== pin.version)
        throw Error("\u7F3A\u5C11\u63A8\u6F14\u63D2\u4EF6\u6216\u7248\u672C\u4E0D\u7B26 " + key3 + "@" + pin.version);
      const copy = structuredClone({
        world,
        branch,
        domains,
        actions,
        goals: goals2,
        rules,
        extensions: extensions2,
        horizon: project2.horizon,
        entities: project2.entities,
        relations: project2.relations
      });
      let compiled;
      try {
        compiled = provider.compile(copy.extensions[key3].data, copy);
      } catch (cause) {
        if (!(cause instanceof TypeError)) throw cause;
        throw Error(
          "\u63A8\u6F14\u63D2\u4EF6 " + key3 + "@" + pin.version + " \u7F16\u8BD1\u5931\u8D25\u3002\u8BF7\u6838\u5BF9 SimulationInput\uFF0C\u63A8\u6F14\u8F93\u5165\u4E0D\u542B\u6B63\u6587\u3001\u5267\u672C\u6216\u4F5C\u54C1\u3002" + cause.message,
          { cause }
        );
      }
      const additions = compiledActions.parse(compiled);
      for (const action3 of additions)
        if (!action3.id.startsWith(key3 + ":")) throw Error("\u63A8\u6F14\u884C\u52A8\u7F3A\u5C11\u63D2\u4EF6\u524D\u7F00 " + key3);
      return additions;
    });
    if (actions.length + extra.length > 5e3) throw Error("\u5408\u8BA1\u884C\u52A8\u8D85\u8FC7 5000");
    return { world, branch, domains, actions: [...actions, ...extra], goals: goals2, rules };
  }
  function evaluate(input, registry = defaults) {
    const project2 = parseProject(input);
    return finishProject(project2, advance(scenario(project2, registry), project2.horizon, { budget: 5e3 }));
  }
  function parseProject(input) {
    const project2 = schema.parse(input);
    const { promises } = project2;
    const refs2 = [
      ...(project2.beats ?? []).map((b) => "beat:" + b.id),
      ...(project2.claims ?? []).map((c) => "claim:" + c.id),
      ...(project2.works ?? []).map((w) => "work:" + w.id),
      ...(project2.relations ?? []).map((r) => "relation:" + r.id),
      ...(project2.entities ?? []).map((e) => e.kind + ":" + e.id),
      ...promises.map((q, i) => "promise:" + (q.id ?? "@" + i)),
      ...project2.assets.map((v, i) => "asset:" + assetId(v, i))
    ];
    if (new Set(refs2).size !== refs2.length) throw Error("\u5BF9\u8C61\u5F15\u7528\u91CD\u590D");
    const known = new Set(refs2);
    checkBindings(project2);
    checkStructure(project2, known);
    const actions = new Map(project2.actions.map((a) => [a.id, a]));
    for (const r of project2.relations ?? []) {
      if (!known.has(r.from) || !known.has(r.to) || r.from === r.to)
        throw Error("\u5173\u7CFB\u4E24\u7AEF\u987B\u4E3A\u4E0D\u540C\u7684\u5DF2\u6709\u5B9E\u4F53\uFF0C\u4F7F\u7528 \u7C7B\u578B:ID \xB7 " + r.id);
      if (r.membership && !canAffiliate(r))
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
    checkClaimLinks({ project: project2, events, through });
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
  function btn(text3, fn, cls = "") {
    const b = document.createElement("button");
    b.textContent = text3;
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
  function form(name6, fields5, done, submit2 = "\u5E94\u7528\u5230\u8349\u7A3F") {
    const d = document.querySelector("dialog");
    const inputs = {};
    const content = stack(title(name6));
    for (const [key3, [label4, value3 = "", mode]] of Object.entries(fields5)) {
      const input = Array.isArray(mode) ? select(mode, value3) : document.createElement(mode ? "textarea" : "input");
      if (input instanceof HTMLTextAreaElement) input.rows = Number(mode);
      input.value = value3;
      inputs[key3] = input;
      content.append(el("label", "", label4, input));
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
  function details(label4, value3) {
    return el("details", "", el("summary", "", label4), el("pre", "", JSON.stringify(value3, null, 2)));
  }

  // src/studio/assets.ts
  function references(a) {
    return a.links?.length ? a.links : [{ kind: "other", id: a.target }];
  }
  var kinds2 = { image: "\u56FE\u7247", audio: "\u97F3\u9891", video: "\u89C6\u9891", model3d: "3D \u6A21\u578B", other: "\u5176\u4ED6" };
  function library(p, sim, change, remove) {
    const targets = [];
    const add2 = (kind, id2, label4, version3) => targets.push({ label: label4, ref: { kind, id: id2, version: version3 } });
    p.passages.forEach(
      (v, i) => add2("passage", v.id, "\u7B2C " + (i + 1) + " \u6BB5 \xB7 " + v.text.slice(0, 18), v.version)
    );
    for (const c of new Set(p.passages.map((v) => v.chapter))) if (c) add2("chapter", c, "\u7AE0\u8282 \xB7 " + c);
    for (const e of sim.events) add2("event", e.id, "T" + e.at + " \xB7 " + (e.fragment?.title ?? e.id));
    for (const n of new Set(
      sim.events.flatMap((e) => [
        e.actor,
        ...e.messages.map((m) => m.to),
        ...e.fragment?.relation?.slice(0, 2) ?? []
      ])
    ))
      if (n) add2("person", n, "\u4EBA\u7269 \xB7 " + n);
    for (const n of new Set(sim.events.map((e) => e.fragment?.track))) if (n) add2("thread", n, "\u6545\u4E8B\u7EBF \xB7 " + n);
    const choices = [["", "\u5176\u4ED6\u5BF9\u8C61"], ...targets.map((t, i) => [String(i), t.label])];
    function parse(d) {
      return d.ref ? targets[Number(d.ref)].ref : { kind: "other", id: d.target };
    }
    function edit7(i) {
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
    const list4 = stack(), filter = document.createElement("input");
    filter.placeholder = "\u641C\u7D22\u7D20\u6750\u3001\u5BF9\u8C61\u6216\u6388\u6743";
    function render() {
      list4.replaceChildren();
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
              btn("\u767B\u8BB0\u65B0\u7248\u672C", () => edit7(i)),
              remove("assets", i)
            )
          ),
          hint(a.uri),
          hint(a.credit || "\u6765\u6E90\u4E0E\u6388\u6743\u5F85\u786E\u8BA4")
        );
        info.forEach(
          ({ label: label4, stale }, j) => item.append(
            bar(
              label4,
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
        list4.append(el("div", "item", item));
      });
      if (!list4.childElementCount) list4.append(hint("\u6682\u65E0\u5339\u914D\u7D20\u6750"));
    }
    filter.oninput = render;
    render();
    return panel(
      bar(
        title("\u7D20\u6750\u7D22\u5F15"),
        filter,
        btn("\u5173\u8054\u7D20\u6750", () => edit7(), "primary")
      ),
      hint("\u8BB0\u5F55\u6587\u4EF6\u4F4D\u7F6E\u548C\u6388\u6743\uFF0C\u539F\u59CB\u6587\u4EF6\u8BF7\u53E6\u884C\u4FDD\u5B58\u3002\u65B0\u7248\u672C\u4FDD\u7559\u65E7\u7248\u767B\u8BB0\u3002"),
      list4
    );
  }

  // src/studio/writing.ts
  var cursor = () => ({ id: "", start: 0, end: 0, focus: false, lens: "\u8BFB\u5230\u8FD9\u91CC", actor: "" });
  function writing(p, s, c, save, redraw, tools, trace, canon, pin) {
    const pages = p.passages;
    const byId2 = new Map(s.events.map((e) => [e.id, e]));
    const nav = el("aside", "outline"), paper = el("section", "paper"), side2 = el("aside", "inspector stack");
    const desk = el("div", "desk", nav, paper, side2);
    const inputs = [], links = [];
    const label4 = el("small"), heading2 = el("h1"), count2 = hint("");
    const focus = btn(c.focus ? "\u9000\u51FA\u4E13\u6CE8" : "\u4E13\u6CE8", () => {
      c.focus = !c.focus;
      redraw();
    });
    desk.classList.toggle("quiet", c.focus);
    const lookup2 = document.createElement("input");
    lookup2.placeholder = "\u67E5\u627E\u7AE0\u8282\u6216\u539F\u53E5";
    lookup2.setAttribute("aria-label", "\u67E5\u627E\u7AE0\u8282\u6216\u539F\u53E5");
    const matches2 = stack();
    lookup2.oninput = () => {
      matches2.replaceChildren();
      const text3 = lookup2.value.trim();
      if (!text3) return;
      const found = pages.map((p2, j) => ({ p: p2, j, at: p2.text.indexOf(text3) })).filter((r) => r.at >= 0 || r.p.chapter?.includes(text3));
      matches2.append(hint(found.length + " \u5904\u5339\u914D"));
      for (const { p: p2, j, at } of found.slice(0, 30))
        matches2.append(
          btn(
            j + 1 + " \xB7 " + p2.text.slice(Math.max(0, at - 4), Math.max(0, at) + 18),
            () => jump(j, Math.max(0, at), at < 0 ? 0 : at + text3.length)
          )
        );
    };
    const find = el("details", "find", el("summary", "", "\u67E5\u627E"), lookup2, matches2);
    paper.append(bar(label4, find, focus), heading2);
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
    function describe2(i) {
      const v = pages[i];
      if (!v) return;
      index = i;
      c.id = v.id;
      const event = byId2.get(v.event);
      label4.textContent = "\u7B2C " + (i + 1) + " \u6BB5\u3000/\u3000" + pages.length + "\u3000\xB7\u3000" + (event ? "T" + event.at : "\u672A\u5173\u8054");
      heading2.textContent = pages[0]?.chapter || "\u6B63\u6587";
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
      const name6 = (id2) => byId2.get(id2)?.fragment?.title ?? id2;
      const body = stack();
      const lenses = ["\u8BFB\u5230\u8FD9\u91CC", "\u4EBA\u7269\u6240\u77E5", "\u4F5C\u8005\u5E55\u540E"];
      side2.replaceChildren(
        row(
          ...lenses.map(
            (l) => btn(
              l,
              () => {
                c.lens = l;
                describe2(i);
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
          el("p", "", review.disclosed.map(name6).join("\u3001") || "\u6682\u65E0\u62AB\u9732")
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
                describe2(i);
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
        const projected = s.events.map(authorEvent(s.events, p));
        for (const e of explain({ ...log, events: projected }, event.id).reverse()) {
          body.append(btn("T" + e.at + " \xB7 " + name6(e.id), () => trace(e.id, e.at)));
          if (e.causes.length) body.append(hint("\u524D\u56E0\u3000" + e.causes.map(name6).join("\u3001")));
          if (e.informedBy.length) body.append(hint("\u6D88\u606F\u3000" + e.informedBy.map(name6).join("\u3001")));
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
        for (const [label5, a] of [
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
              label5 + " \xB7 " + (valid ? "" : "\u9700\u590D\u6838 \xB7 ") + a.quote,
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
        side2.append(group2);
      }
      if (clues.childElementCount) side2.append(hint("\u4F5C\u8005\u4F0F\u7B14"), clues);
      side2.append(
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
                describe2(i);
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
      count2.textContent = pages.reduce((n, v2) => n + v2.text.length, 0) + " \u5B57\u3000\xB7\u3000\u56DE\u8F66\u5206\u6BB5\uFF0CShift + \u56DE\u8F66\u6362\u884C";
    }
    function insert(i, text3, chapter) {
      const id2 = crypto.randomUUID(), event = "\u573A\u666F-" + id2;
      p.actions.push({
        id: event,
        at: p.horizon,
        fragment: { track: "\u6B63\u6587", title: chapter, detail: "\u6B63\u6587\u573A\u666F" }
      });
      pages.splice(i, 0, { id: id2, event, version: crypto.randomUUID(), chapter, text: text3, reveals: [] });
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
        if (index !== i) describe2(i);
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
          if (desk.isConnected) describe2(index);
        }, 300);
      };
      t.addEventListener("compositionend", () => {
        if (desk.isConnected) describe2(index);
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
      heading2.textContent = "\u7B2C\u4E00\u7AE0";
      const t = document.createElement("textarea");
      t.placeholder = "\u4ECE\u4E00\u53E5\u8BDD\u5F00\u59CB\u4F60\u7684\u6545\u4E8B\u2026";
      t.className = "prose";
      t.rows = 3;
      t.setAttribute("aria-label", "\u7B2C 1 \u6BB5\u6B63\u6587");
      paper.append(el("article", "", t));
      side2.append(title("\u5F00\u59CB\u521B\u4F5C"), hint("\u53EF\u76F4\u63A5\u5199\u5165\u6B63\u6587\uFF0C\u6216\u5148\u5728\u4E16\u754C\u4E2D\u5EFA\u7ACB\u4EBA\u7269\u4E0E\u4E8B\u4EF6\u3002"), tools(0));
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
        describe2(0);
      };
    } else {
      const resume = c.id === pages[index].id;
      describe2(index);
      if (resume) {
        const { start: start2, end } = c;
        queueMicrotask(() => {
          if (desk.isConnected) jump(index, start2, end);
        });
      }
    }
    paper.append(count2);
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
      for (const key3 of /* @__PURE__ */ new Set([...Object.keys(old?.sets ?? {}), ...Object.keys(e.sets)])) {
        const a = old?.sets[key3], b = e.sets[key3];
        if (a !== b) diff.push(key3 + "\u3000" + String(a ?? "\u672A\u5199\u5165") + " \u2192 " + String(b ?? "\u672A\u5199\u5165"));
      }
      if (old && old.at !== e.at) diff.push("\u53D1\u751F\u65F6\u95F4 T" + old.at + " \u2192 T" + e.at);
      if (old && JSON.stringify(old.messages) !== JSON.stringify(e.messages))
        diff.push("\u901A\u77E5\u5185\u5BB9\u6216\u9001\u8FBE\u6761\u4EF6\u53D8\u5316");
      const label4 = !old ? "\u65B0\u589E \xB7 " + status2[e.status] : old.status === e.status ? "\u5185\u5BB9\u53D8\u5316" : status2[old.status] + " \u2192 " + status2[e.status];
      changes.append(
        stack(
          bar(
            "T" + e.at + " \xB7 " + (e.fragment?.title ?? e.decision?.rule ?? e.id),
            pill(label4, e.status !== "success")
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
      (action3, index) => Object.entries(action3.sets ?? {}).flatMap(
        ([key3, value3]) => (p.domains[key3] ?? []).filter((next) => value3 !== next).map((next) => ({ action: action3, index, key: key3, value: value3, next }))
      )
    );
    if (!choices.length) throw Error("\u5148\u5728\u4E16\u754C\u8BBE\u5B9A\u4E2D\u7ED9\u4E00\u4E2A\u5C5E\u6027\u6DFB\u52A0\u591A\u4E2A\u53EF\u9009\u503C\uFF0C\u5E76\u7528\u4E8B\u4EF6\u6539\u53D8\u8FD9\u4E2A\u5C5E\u6027\u3002");
    const output = stack();
    function preview(n) {
      const { action: action3, index, key: key3, value: value3, next } = choices[n];
      const copy = structuredClone(p);
      const changed = copy.actions[index];
      changed.sets[key3] = next;
      const fragment2 = {
        track: action3.fragment?.track ?? "\u4E16\u754C",
        title: key3 + " \xB7 " + next,
        detail: "T" + action3.at + "\uFF0C" + key3 + "\u53D8\u4E3A\u300C" + next + "\u300D\u3002",
        relation: action3.fragment?.relation
      };
      changed.fragment = fragment2;
      const recipients = [];
      for (const m of changed.messages ?? []) {
        const direct = m.believes?.[key3] === value3;
        const same = action3.fragment && JSON.stringify(m.fragment) === JSON.stringify(action3.fragment);
        if (direct && m.believes) m.believes[key3] = next;
        if (same) m.fragment = fragment2;
        if (same || direct) recipients.push(m.to);
      }
      try {
        const result2 = evaluate(copy);
        output.replaceChildren(
          hint(
            "\u4FDD\u7559\u539F\u7A3F \xB7 \u63A8\u6F14\u81F3 T" + p.horizon + "\u3002\u5C06\u4EE5\u5C5E\u6027\u63CF\u8FF0\u66FF\u6362\u4E8B\u4EF6\u6587\u6848" + (recipients.length ? "\uFF0C\u540C\u6B65\u5339\u914D\u539F\u503C\u6216\u539F\u6587\u7684\u901A\u77E5\u7ED9 " + recipients.join("\u3001") : "") + "\u3002\u8BF7\u590D\u6838\u539F\u6709\u81EA\u5B9A\u4E49\u6D88\u606F\u3002"
          ),
          consequences(sim, result2),
          bar(
            btn("\u653E\u5F03\u8BD5\u6F14", () => dlg.close()),
            btn(
              "\u5E94\u7528\u5230\u672C\u673A\u8349\u7A3F",
              () => {
                apply(result2.project);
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
      choices.map(({ action: action3, key: key3, value: value3, next }, i) => [
        String(i),
        "T" + action3.at + " " + (action3.fragment?.title ?? action3.id) + " \xB7 " + key3 + " " + value3 + " \u2192 " + next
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
    const names3 = new Map(view2.project.entities?.map((e) => [e.kind + ":" + e.id, e.name]));
    const person = (id2) => names3.get("character:" + id2) ?? id2;
    const site = (id2) => names3.get("location:" + id2) ?? id2;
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
            text: person(m.to) + " \xB7 " + m.via + " \xB7 " + entry.name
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
            text: person(actor) + (leaving ? " \u79BB\u5F00 " + site(prior) : " \u62B5\u8FBE " + site(value3))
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
    const key3 = (title2, text3) => {
      const node = el("button", "", text3);
      node.type = "button";
      node.title = title2;
      node.setAttribute("aria-label", title2);
      return node;
    };
    const prev = key3("\u4E0A\u4E00\u65F6\u523B", "\u2039"), next = key3("\u4E0B\u4E00\u65F6\u523B", "\u203A"), toggle = key3("\u64AD\u653E\u6F14\u8FDB", "\u25B6 \u64AD\u653E");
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

  // src/knowledge/neighborhood.ts
  var nodeRef = (kind, name6) => kind === "entity" ? name6 : (kind === "person" ? "character:" : "location:") + name6;
  function nodeFor(ref) {
    if (ref.startsWith("character:")) return { kind: "person", name: ref.slice(10) };
    if (ref.startsWith("location:")) return { kind: "place", name: ref.slice(9) };
    return { kind: "entity", name: ref };
  }
  function neighborhood(entries, catalog) {
    const people = /* @__PURE__ */ new Map();
    const sites = /* @__PURE__ */ new Map();
    const entities = /* @__PURE__ */ new Map();
    const labels3 = /* @__PURE__ */ new Map();
    const namesByKind = { person: people, place: sites, entity: entities };
    const records = new Map(catalog?.dossiers.map((d) => [d.ref, d]));
    const adjacent = /* @__PURE__ */ new Map();
    for (const d of records.values()) {
      const { kind, name: name6 } = nodeFor(d.ref);
      labels3.set(d.ref, d.name);
      namesByKind[kind].set(name6, /* @__PURE__ */ new Set());
    }
    for (const tie of catalog?.ties ?? []) {
      for (const ref of [tie.from, tie.to]) {
        const list4 = adjacent.get(ref) ?? [];
        const out = ref === tie.from;
        list4.push({
          target: nodeFor(out ? tie.to : tie.from),
          caption: (out ? "\u2192 " : "\u2190 ") + tie.label,
          side: 1
        });
        adjacent.set(ref, list4);
      }
    }
    const title2 = (target) => target.kind === "event" ? target.entry.name : labels3.get(nodeRef(target.kind, target.name)) ?? target.name;
    const here = /* @__PURE__ */ new Map();
    const occupants = /* @__PURE__ */ new Map();
    const locations = /* @__PURE__ */ new Map();
    const byId2 = /* @__PURE__ */ new Map();
    const outgoing = /* @__PURE__ */ new Map();
    const names3 = (v) => new Set([v.event?.actor, ...v.relation?.slice(0, 2) ?? []].filter((s) => !!s));
    function include(index, key3, entry) {
      if (!index.has(key3)) index.set(key3, /* @__PURE__ */ new Set());
      index.get(key3).add(entry);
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
      for (const c of v.scene?.credits ?? []) {
        labels3.set(c.ref, c.name);
        const node = nodeFor(c.ref);
        include(namesByKind[node.kind], node.name, v);
      }
      for (const n of names3(v)) include(people, n, v);
      for (const n of v.recipients ?? []) include(people, n, v);
      const changes = /* @__PURE__ */ new Map();
      const facts2 = e ? e.status === "success" ? e.sets : {} : v.positions ?? {};
      for (const [key3, value3] of Object.entries(facts2)) {
        if (!key3.startsWith("\u4F4D\u7F6E/") || typeof value3 !== "string") continue;
        const actor = key3.slice(3);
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
      const event = (entry, caption, side2) => links.push({ target: { kind: "event", entry }, caption, side: side2 });
      const person = (name6, caption, side2) => links.push({ target: { kind: "person", name: name6 }, caption, side: side2 });
      const place2 = (name6, caption) => links.push({ target: { kind: "place", name: name6 }, caption, side: 1 });
      if (target.kind === "event") {
        const v = target.entry, e = v.event;
        const prev = /* @__PURE__ */ new Set([...e?.causes ?? [], ...e?.informedBy ?? []]);
        for (const id2 of prev) {
          const source = byId2.get(id2);
          if (source) event(source, e?.informedBy.includes(id2) ? "\u6D88\u606F\u6765\u6E90" : "\u524D\u56E0", 0);
        }
        if (e) for (const [item, caption] of outgoing.get(e.id) ?? []) event(item, caption, 1);
        const changes = locations.get(v);
        for (const name6 of /* @__PURE__ */ new Set([...names3(v), ...changes.keys()])) {
          person(name6, name6 === e?.actor ? "\u884C\u52A8\u8005" : v.relation?.[2] ?? "\u4EBA\u7269", 0);
        }
        const attached = /* @__PURE__ */ new Set([...names3(v), ...changes.keys()]);
        for (const c of v.scene?.credits ?? []) {
          const node = nodeFor(c.ref);
          if (node.kind === "person") {
            if (attached.has(node.name)) continue;
            attached.add(node.name);
          }
          links.push({ target: node, caption: c.role, side: node.kind === "person" ? 0 : 1 });
        }
        for (const who of v.recipients ?? []) if (!attached.has(who)) person(who, "\u5DF2\u6536\u4FE1", 1);
        for (const [actor, site] of changes) if (site !== "\u5728\u9014") place2(site, actor + " \xB7 \u4F4D\u7F6E");
        const index = entries.indexOf(v);
        for (const side2 of [0, 1]) {
          if (links.some((l) => l.side === side2)) continue;
          const step = side2 === 0 ? -1 : 1;
          const neighbor = entries[index + step];
          if (neighbor) event(neighbor, side2 === 0 ? "\u4E0A\u4E00\u8BB0\u5F55" : "\u4E0B\u4E00\u8BB0\u5F55", side2);
        }
      } else if (target.kind === "person" || target.kind === "entity") {
        const name6 = target.name;
        const site = target.kind === "person" ? here.get(name6) : void 0;
        if (site && site !== "\u5728\u9014") place2(site, "\u5F53\u524D\u4F4D\u7F6E");
        const seen2 = /* @__PURE__ */ new Set();
        const ref = nodeRef(target.kind, name6);
        for (const v of [...namesByKind[target.kind].get(name6) ?? []].reverse()) {
          const credit = v.scene?.credits.find((c) => c.ref === ref);
          event(v, credit?.role ?? v.track, 0);
          for (const r of v.scene?.ties ?? []) {
            if (r.from !== ref && r.to !== ref) continue;
            const other2 = r.from === ref ? r.to : r.from;
            if (seen2.has(other2)) continue;
            seen2.add(other2);
            links.push({
              target: nodeFor(other2),
              caption: (r.from === ref ? "\u2192 " : "\u2190 ") + (r.ended ? "\u89E3\u9664 \xB7 " : "") + r.label,
              side: 1
            });
          }
          if (v.scene || !v.relation) continue;
          const [a, b, label4] = v.relation;
          if (a !== name6 && b !== name6) continue;
          const other = a === name6 ? b : a;
          if (!seen2.has(other) && other !== name6) person(other, a === name6 ? "\u2192 " + label4 : label4 + " \u2190", 1);
          seen2.add(other);
        }
      } else {
        for (const v of [...sites.get(target.name) ?? []].reverse())
          event(v, v.scene?.credits.find((c) => c.ref === "location:" + target.name)?.role ?? "\u4F4D\u7F6E\u8BB0\u5F55", 0);
        for (const actor of occupants.get(target.name) ?? []) person(actor, "\u5F53\u524D\u5728\u573A", 1);
      }
      if (target.kind !== "event") {
        const extra = adjacent.get(nodeRef(target.kind, target.name)) ?? [];
        for (const l of extra) {
          const t = l.target;
          if (t.kind === "event") continue;
          if (!links.some((v) => v.target.kind === t.kind && v.target.name === t.name && v.caption === l.caption))
            links.push(l);
        }
      }
      return links;
    }
    return { people, sites, entities, here, explore, title: title2, namesByKind, records, byId: byId2, catalog };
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

  // src/studio/skyTree.ts
  function layerOf(t) {
    if (t.kind === "event") return "\u4E8B\u4EF6";
    if (t.kind === "person") return "\u4EBA\u7269";
    if (t.kind === "place") return "\u5730\u70B9";
    const prefix4 = t.name.split(":")[0];
    return { object: "\u7269\u54C1", faction: "\u52BF\u529B", thread: "\u6545\u4E8B\u7EBF", lore: "\u8BBE\u5B9A" }[prefix4] ?? "\u6863\u6848";
  }
  function batches(values, size2) {
    const array = [];
    for (let i = 0; i < values.length; i += size2) array.push(values.slice(i, i + size2));
    return array;
  }
  function skyTree(entries, graph) {
    const items = /* @__PURE__ */ new Map();
    const index = new Map(entries.map((e, i) => [e, String(i)]));
    const key3 = (t) => t.kind === "event" ? "event:" + (t.entry.event?.id ?? index.get(t.entry)) : nodeRef(t.kind, t.name);
    const leaves = [];
    const byLayer = /* @__PURE__ */ new Map();
    const leaf = (t) => {
      const title2 = t.kind === "event" ? "T" + t.entry.at + " \xB7 " + t.entry.name : graph.title(t);
      const layer = layerOf(t);
      const item = { id: key3(t), count: 1, target: t, title: title2, layer };
      items.set(item.id, item);
      leaves.push(item);
      const list4 = byLayer.get(layer) ?? [];
      list4.push(item);
      byLayer.set(layer, list4);
      return item;
    };
    const group2 = (title2, children, layer = children[0]?.layer ?? "") => {
      const count2 = children.reduce((n, c) => n + c.count, 0);
      const item = { id: "group:" + items.size, title: title2, layer, count: count2, children };
      for (const c of children) c.parent = item;
      items.set(item.id, item);
      return item;
    };
    const events = entries.map((entry) => leaf({ kind: "event", entry }));
    for (const kind of ["person", "place", "entity"])
      for (const name6 of graph.namesByKind[kind].keys()) leaf({ kind, name: name6 });
    const overview = [];
    const interval = (list4) => {
      const time4 = (s, last = false) => s.title.split(" \xB7 ")[0].split(" \u2013 ").at(last ? -1 : 0);
      return time4(list4[0]) + " \u2013 " + time4(list4.at(-1), true);
    };
    const shrink = (children, size2, step, range) => {
      let level = children;
      while (level.length > size2) level = batches(level, step).map((b) => group2(range(b), b));
      return level;
    };
    if (leaves.length <= 22) overview.push(...leaves);
    else {
      const unused = new Set(events);
      const sections = [];
      for (const c of graph.catalog?.chapters ?? []) {
        const members = [];
        for (const id2 of c.events) {
          const item = items.get("event:" + id2);
          if (item && unused.delete(item)) members.push(item);
        }
        if (!members.length) continue;
        const pages = members.length > 16 ? batches(members, 10).map((b) => group2(interval(b), b)) : members;
        sections.push(group2(c.title, shrink(pages, 12, 6, interval)));
      }
      const chapters = shrink(sections, 8, 4, (b) => {
        const first = b[0].title.split(" \u2013 ")[0], last = b.at(-1).title.split(" \u2013 ").at(-1);
        return b.length === 1 ? first : first + " \u2013 " + last;
      });
      overview.push(...chapters);
      const others = [...unused];
      const blocks2 = others.length <= 6 ? others : batches(others, 10).map((b) => group2(interval(b), b));
      overview.push(...shrink(blocks2, sections.length ? 4 : 8, 4, interval));
      for (const [layer, grouped] of byLayer) {
        if (layer === "\u4E8B\u4EF6") continue;
        const compact = shrink(
          grouped,
          14,
          10,
          (b) => b[0].title.split(" \u2013 ")[0] + " \u2013 " + b.at(-1).title.split(" \u2013 ").at(-1)
        );
        if (grouped.length === 1 || grouped.length <= 5 && overview.length + grouped.length <= 14)
          overview.push(...compact);
        else overview.push(group2(layer, compact, layer));
      }
    }
    const root = group2("\u5168\u666F", overview, "\u5168\u90E8");
    return { items, root, key: key3, leaves, byLayer };
  }
  var clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  function skyLevel(tree, lens) {
    const scope = lens.scope && tree.items.get(lens.scope);
    return scope && scope.children ? scope : tree.root;
  }
  function skyPositions(tree, lens, w, h) {
    const scope = skyLevel(tree, lens);
    const scale = lens.scale ?? 1;
    const rx = Math.max(12, (w - 112) * 0.5), ry = Math.max(12, (h - 102) * 0.49);
    const project2 = projector(lens.flat ? 0 : lens.yaw ?? 0, lens.flat ? 0 : lens.pitch ?? 0.24, 1);
    const spots = [];
    const top = 36;
    const cx = w / 2 + (lens.x ?? 0) * w, cy = h / 2 + 12 + (lens.y ?? 0) * h;
    const visit2 = (group2, x, y, r) => {
      const list4 = group2.children;
      for (let i = 0; i < list4.length; i++) {
        const item = list4[i];
        if (lens.layer && item.layer !== lens.layer) continue;
        const theta = i * 2.39996323 - 0.75;
        const d = list4.length === 1 ? 0 : Math.sqrt((i + 0.32) / list4.length);
        const p = project2({
          x: Math.cos(theta) * d,
          y: Math.sin(theta) * d,
          z: lens.flat ? 0 : 0.36 * Math.sin(i * 1.83 + 0.45)
        });
        const a = x + p.x * rx * r, b = y + p.y * ry * r;
        if (item.children && r >= 2.45) {
          if (a + rx * r * 0.55 < -80 || a - rx * r * 0.55 > w + 80 || b + ry * r * 0.55 < -60 || b - ry * r * 0.55 > h + 60)
            continue;
          visit2(item, a, b, r * 0.38);
          continue;
        }
        if (a < -40 || a > w + 40 || b < top - 40 || b > h + 40) continue;
        const label4 = item.title + (item.children ? " \xB7 " + item.count : "");
        const width = Math.min(
          w - 8,
          item.children ? 160 : 144,
          Math.max(62, 28 + Array.from(label4).reduce((s, c) => s + (c.charCodeAt(0) > 255 ? 12.5 : 7.4), 0))
        );
        spots.push({ item, x: a, y: b, depth: p.depth, width, height: 30 });
      }
    };
    visit2(scope, cx, cy, scale);
    const result2 = [];
    for (const p of spots.sort((a, b) => b.depth - a.depth)) {
      const fit = (width, height, limit) => {
        for (let j = 0; j < limit; j++) {
          const r = j ? 9 * Math.sqrt(j) : 0;
          const a = j * 2.39996323;
          const x = clamp(p.x + r * Math.cos(a), width / 2 + 3, w - width / 2 - 3);
          const y = clamp(p.y + r * Math.sin(a), top + height / 2, h - height / 2 - 5);
          if (result2.some(
            (q) => Math.abs(q.x - x) < (q.width + width) / 2 + 3 && Math.abs(q.y - y) < (q.height + height) / 2 + 4
          ))
            continue;
          result2.push({ ...p, x, y, width, height });
          return true;
        }
        return false;
      };
      if (fit(p.width, 30, 150)) continue;
      if (p.width > 88 && fit(86, 30, 150)) continue;
      if (fit(28, 28, 220)) continue;
    }
    if (result2.length !== spots.length) {
      const rows2 = Math.floor((h - top - 4) / 34);
      const cols = Math.ceil(spots.length / Math.max(1, rows2));
      const cellWidth = (w - 6) / cols;
      if (rows2 > 0 && cellWidth >= 31) {
        const cellHeight = (h - top - 4) / rows2;
        const cells = Array.from({ length: rows2 * cols }, (_, i) => ({
          x: 3 + cellWidth * (0.5 + i % cols),
          y: top + cellHeight * (0.5 + Math.floor(i / cols))
        }));
        result2.length = 0;
        for (const p of spots) {
          let index = 0, best = Infinity;
          cells.forEach(({ x, y }, i) => {
            const d = (x - p.x) ** 2 + (y - p.y) ** 2;
            if (d < best) {
              index = i;
              best = d;
            }
          });
          const [cell] = cells.splice(index, 1);
          const width = Math.min(p.width, cellWidth - 3);
          result2.push({ ...p, ...cell, width: width < 56 ? 28 : width });
        }
      }
    }
    return { spots: result2, scope, cx, cy, rx, ry };
  }

  // src/studio/worldSky.ts
  var symbol = (item) => item.children ? "\u2726" : { person: "\u25CF", place: "\u25A0", event: "\u25C6", entity: "\u25B2" }[item.target.kind];
  var colors = {
    \u4EBA\u7269: "mark",
    \u5730\u70B9: "gold",
    \u4E8B\u4EF6: "blue",
    \u52BF\u529B: "rose",
    \u7269\u54C1: "org",
    \u6545\u4E8B\u7EBF: "accent"
  };
  var ink = (item) => colors[item.layer] ?? "org";
  var label3 = (item) => item.title + (item.children ? " \xB7 " + item.count : "");
  var describe = (item) => (item.children ? "\u5C55\u5F00" + item.layer : "\u8FFD\u6EAF" + (item.target?.kind === "entity" ? "\u6863\u6848" : item.layer)) + " \xB7 " + label3(item);
  var turn = Math.PI * 2;
  var count = (list4) => list4.reduce((v, p) => v + p.item.count, 0);
  function worldSky(entries, graph, lens, visit2, beforeMove, changed, query = "", motion) {
    const tree = skyTree(entries, graph);
    const root = el("div", "dwSky dwWorldSky");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const points = el("div", "dwSkyPoints");
    const bearing = el("div", "dwBearing");
    const legend = el(
      "div",
      "dwLegend",
      ...["\u25C6 \u4E8B\u4EF6", "\u25CF \u4EBA\u7269", "\u25A0 \u5730\u70B9", "\u25B2 \u6863\u6848"].map((s) => el("span", "", s))
    );
    root.append(canvas, points, legend, bearing);
    const stats = hint("");
    const location = el("span", "dwScope");
    const footer = bar();
    footer.classList.add("dwSkyNav");
    const buttons = /* @__PURE__ */ new Map();
    let current2, hover, frame2 = 0;
    const adjacencies = /* @__PURE__ */ new Map();
    const edge = (from, to, kind = "related") => {
      const list4 = adjacencies.get(from) ?? /* @__PURE__ */ new Map();
      list4.set(to, kind);
      adjacencies.set(from, list4);
    };
    for (const r of graph.catalog?.ties ?? []) edge(r.from, r.to);
    for (const v of entries) {
      const e = v.event;
      if (!e) continue;
      const here = "event:" + e.id;
      for (const prev of e.causes) edge("event:" + prev, here, "cause");
      for (const prev of e.informedBy) edge("event:" + prev, here, "message");
      for (const c of v.scene?.credits ?? []) edge(here, c.ref);
      if (e.actor) edge(here, "character:" + e.actor);
      for (const to of v.recipients ?? []) edge(here, "character:" + to, "message");
    }
    const promises = new Set(motion?.changes.filter((c) => c.kind === "promise").map((c) => c.entry));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let started;
    let lastFocus;
    const related = /* @__PURE__ */ new Set();
    function frameScope(next) {
      lens.scope = next && next !== tree.root ? next.id : void 0;
      lens.scale = 1;
      lens.x = lens.y = 0;
    }
    function home() {
      frameScope();
      lens.yaw = 0;
      lens.pitch = 0.24;
      lens.layer = void 0;
      changed();
      redraw();
    }
    function move(next) {
      beforeMove();
      frameScope(next);
      changed();
      redraw();
      requestAnimationFrame(() => points.querySelector("button")?.focus({ preventScroll: true }));
    }
    const back = btn("\u4E0A\u4E00\u7EA7", () => move(skyLevel(tree, lens).parent));
    const reset = btn("\u5168\u666F", () => {
      beforeMove();
      home();
    });
    const flat = btn("", () => {
      lens.flat = !lens.flat;
      redraw();
    });
    flat.setAttribute("aria-label", "\u5207\u6362\u5E73\u9762\u4E0E\u4E09\u7EF4");
    const turnMode = btn("", () => {
      lens.rotate = !lens.rotate;
      redraw();
    });
    turnMode.setAttribute("aria-label", "\u5207\u6362\u62D6\u52A8\u5E73\u79FB\u4E0E\u65CB\u8F6C");
    turnMode.title = "\u62D6\u52A8\u5E73\u79FB\u6216\u65CB\u8F6C\u3002\u6309\u4F4F Shift \u4E34\u65F6\u5207\u6362\u3002";
    const selected = btn("\u5B9A\u4F4D\u6240\u9009", () => {
      if (!current2) return;
      beforeMove();
      if (current2.layer !== lens.layer) delete lens.layer;
      frameScope(current2.parent);
      changed();
      redraw();
    });
    const layers = select(
      [["", "\u5168\u90E8\u56FE\u5C42"], ...Array.from(tree.byLayer, ([k, v]) => [k, k + " \xB7 " + v.length])],
      lens.layer ?? "",
      (value3) => {
        beforeMove();
        frameScope();
        lens.layer = value3 || void 0;
        changed();
        redraw();
      }
    );
    layers.setAttribute("aria-label", "\u661F\u56FE\u56FE\u5C42");
    const keys = row(reset, back, selected, turnMode, flat, layers);
    keys.classList.add("dwSkyTools");
    const hints = el("div", "dwSkyHint");
    root.append(hints);
    const index = el("details", "dwSkyIndex");
    const summary = el("summary");
    const results = el("div", "dwSkyResults");
    const pager = row();
    index.append(summary, results, pager);
    footer.append(index, row(location, stats), keys);
    const q = query.trim().toLocaleLowerCase();
    const hits = /* @__PURE__ */ new Set();
    const matches2 = (s) => !!s?.toLocaleLowerCase().includes(q);
    const references2 = /* @__PURE__ */ new Set();
    if (q)
      for (const m of graph.catalog?.mentions ?? []) {
        const d = graph.records.get(m.ref);
        if (matches2(d?.name) || d?.aliases?.some(matches2)) references2.add("event:" + m.event);
      }
    const found = tree.leaves.filter((item) => {
      if (!q) return true;
      const t = item.target;
      const d = graph.records.get(item.id);
      if (matches2(item.title) || matches2(item.id) || matches2(d?.summary) || d?.aliases?.some(matches2))
        return true;
      if (t.kind !== "event") return false;
      const e = t.entry;
      return references2.has(item.id) || matches2(e.track) || matches2(e.text) || matches2(e.event?.actor) || e.relation?.some(matches2) || e.scene?.credits.some((c) => [c.name, c.role, c.ref].some(matches2)) || e.scene?.moments.some((m) => [m.title, m.heading, m.action, m.end].some(matches2)) || e.scene?.changes.some((c) => matches2(c.text));
    });
    if (q) {
      const score2 = (s) => s.title.toLocaleLowerCase() === q ? 0 : s.title.toLocaleLowerCase().startsWith(q + " \xB7 ") ? 1 : s.target?.kind !== "event" ? 2 : matches2(s.title) ? 3 : 4;
      found.sort((a, b) => score2(a) - score2(b));
      for (const item of found) for (let it = item; it; it = it.parent) hits.add(it);
      index.open = true;
    }
    function directory(page) {
      const size2 = 10;
      summary.textContent = (q ? "\u5B9A\u4F4D\u7ED3\u679C" : "\u5168\u90E8\u5BF9\u8C61") + " \xB7 " + found.length + (q ? "\u3000\u70B9\u51FB\u5B9A\u4F4D" : "");
      const list4 = found.slice(page * size2, page * size2 + size2);
      results.replaceChildren(
        ...list4.map((item) => {
          const b = btn((references2.has(item.id) ? "\u6587\u5B57\u63D0\u53CA" : item.layer) + " \xB7 " + item.title, () => {
            visit2(item.target);
            if (!q) index.open = false;
          });
          b.title = item.title;
          return b;
        })
      );
      const prev = btn("\u4E0A\u4E00\u9875", () => directory(page - 1)), next = btn("\u4E0B\u4E00\u9875", () => directory(page + 1));
      prev.disabled = page === 0;
      next.disabled = (page + 1) * size2 >= found.length;
      pager.replaceChildren(prev, hint(page + 1 + " / " + Math.ceil(found.length / size2)), next);
      pager.hidden = found.length <= size2;
      if (!found.length) results.append(hint("\u5F53\u524D\u65F6\u523B\u548C\u89C6\u89D2\u4E0B\u6CA1\u6709\u5339\u914D\u9879\u3002"));
    }
    directory(0);
    const sceneCount = tree.byLayer.get("\u4E8B\u4EF6")?.length ?? 0;
    const registered = [...graph.records.values()].filter((d) => d.registered).length;
    const incidental = tree.root.count - sceneCount - registered;
    const pairs2 = new Set(graph.catalog?.ties.map((r) => JSON.stringify([r.from, r.to].sort()))).size;
    function redraw() {
      if (!frame2) frame2 = requestAnimationFrame(draw2);
    }
    function draw2() {
      frame2 = 0;
      const w = root.clientWidth, h = root.clientHeight;
      if (!w || !h || root.hidden) return;
      const { spots, scope, cx, cy, rx, ry } = skyPositions(tree, lens, w, h);
      const level = lens.scale ?? 1;
      const places = new Map(spots.map((s) => [s.item.id, s]));
      const focus = hover ?? current2;
      turnMode.hidden = !!lens.flat;
      turnMode.setAttribute("aria-pressed", String(!!lens.rotate));
      turnMode.textContent = lens.rotate ? "\u62D6\u52A8\u65CB\u8F6C" : "\u62D6\u52A8\u5E73\u79FB";
      selected.hidden = !current2 || places.has(current2.id);
      hints.textContent = spots.length === 0 ? "\u5F53\u524D\u955C\u5934\u5185\u6CA1\u6709\u5BF9\u8C61\uFF0C\u70B9\u5168\u666F\u590D\u4F4D" : "";
      hints.hidden = spots.length !== 0;
      const total = lens.layer && scope === tree.root ? tree.byLayer.get(lens.layer)?.length ?? 0 : scope.count;
      const represented = count(spots);
      location.hidden = scope === tree.root && !lens.layer;
      location.textContent = (scope === tree.root ? lens.layer ?? scope.title : scope.title) + " \xB7 " + total + " \u4E2A\u5BF9\u8C61";
      stats.textContent = (scope === tree.root && !lens.layer ? graph.catalog ? "\u4E8B\u4EF6 " + sceneCount + "\u3000\u6863\u6848 " + registered + (incidental > 0 ? "\u3000\u672A\u5EFA\u6863 " + incidental : "") + "\u3000\u5173\u7CFB " + pairs2 + " \u5BF9" : "\u5DF2\u77E5\u8BB0\u5F55 " + sceneCount : "") + (represented !== total ? "\u3000\u955C\u5934\u5185 " + represented : "");
      back.hidden = scope === tree.root;
      flat.textContent = lens.flat ? "\u4E09\u7EF4" : "\u5E73\u9762";
      flat.setAttribute("aria-pressed", String(!!lens.flat));
      layers.value = lens.layer ?? "";
      bearing.textContent = lens.flat ? "2D" : "AZ " + Math.round((lens.yaw ?? 0) * 180 / Math.PI) + "\xB0\u3000EL " + Math.round((lens.pitch ?? 0.24) * 180 / Math.PI) + "\xB0";
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const style2 = getComputedStyle(root);
      const tone = (name6) => style2.getPropertyValue("--" + name6).trim() || "#648598";
      ctx.fillStyle = tone("particle");
      for (let i = 0; i < Math.ceil(w * h / 1350); i++) {
        ctx.globalAlpha = 0.16 + 0.18 * (1 + Math.sin(i * 1234));
        const u = ((i * 0.618034 + 0.34 + (lens.x ?? 0) * 0.06) % 1 + 1) % 1, v = ((i * 0.382683 * 3.43 + (lens.y ?? 0) * 0.06) % 1 + 1) % 1;
        ctx.fillRect(u * w, v * h, i % 11 ? 1 : 2, i % 11 ? 1 : 2);
      }
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = tone("rule");
      ctx.lineWidth = 0.8;
      const proj = projector(lens.flat ? 0 : lens.yaw ?? 0, lens.flat ? 1.3 : lens.pitch ?? 0.24, 1);
      for (const r of [0.38, 0.71, 1, 1.25]) {
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const a = turn * i / 120, pt = proj(orbit(a, r, 0.04));
          ctx.lineTo(cx + pt.x * rx * level, cy + pt.y * ry * level);
        }
        ctx.stroke();
      }
      const drawArc = (a, b, hot, kind) => {
        ctx.setLineDash(kind === "message" ? [6, 4] : kind === "cause" ? [] : [2, 3]);
        ctx.strokeStyle = tone(hot ? "accent" : ink(a.item));
        ctx.lineWidth = hot ? 1.75 : 0.95;
        ctx.globalAlpha = hot ? 0.9 : spots.length > 20 ? 0.17 : 0.35;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(
          (a.x + b.x) / 2 + (b.y - a.y) * 0.09,
          (a.y + b.y) / 2 + (a.x - b.x) * 0.09,
          b.x,
          b.y
        );
        ctx.stroke();
      };
      for (const a of spots)
        for (const [key3, kind] of adjacencies.get(a.item.id) ?? []) {
          const b = places.get(key3);
          if (b) drawArc(a, b, focus === a.item || focus === b.item, kind);
        }
      if (focus?.target && places.has(focus.id)) {
        const a = places.get(focus.id);
        if (lastFocus !== focus) {
          lastFocus = focus;
          related.clear();
          for (const l of graph.explore(focus.target)) {
            if (["\u4E0A\u4E00\u8BB0\u5F55", "\u4E0B\u4E00\u8BB0\u5F55"].includes(l.caption)) continue;
            related.add(tree.key(l.target));
          }
        }
        for (const b of spots)
          if (related.has(b.item.id) && !adjacencies.get(focus.id)?.has(b.item.id) && !adjacencies.get(b.item.id)?.has(focus.id))
            drawArc(a, b, true, "related");
      }
      ctx.setLineDash([]);
      if (motion?.changes.length) {
        const now = performance.now();
        started ??= now;
        const progress2 = reduce ? 1 : Math.min(1, (now - started) / 640);
        let moving = false;
        for (const m of motion.changes) {
          if (!m.actor || m.kind === "promise") continue;
          const actor = places.get("character:" + m.actor);
          const site = m.site ? places.get("location:" + m.site) : places.get(tree.key({ kind: "event", entry: m.entry }));
          if (!actor || !site) continue;
          moving = true;
          const [from, to] = m.kind === "arrival" ? [actor, site] : [site, actor];
          const color = tone(m.kind === "delivery" ? "accent" : "gold");
          ctx.globalAlpha = 0.65;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
          const k = 0.2 + progress2 * 0.6;
          ctx.fillStyle = color;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, 3.6, 0, turn);
          ctx.fill();
        }
        if (moving && progress2 < 1) redraw();
      }
      const active2 = /* @__PURE__ */ new Set();
      for (let item = current2; item; item = item.parent) active2.add(item);
      for (const [item, b] of buttons)
        if (!places.has(item.id)) {
          if (item === hover) hover = void 0;
          b.remove();
          buttons.delete(item);
        }
      for (const p of spots) {
        const { item, x, y, width, height } = p;
        const color = tone(ink(item));
        if (item.children || active2.has(item) || hover === item) {
          const r = item.children ? 66 : 46;
          const glow = ctx.createRadialGradient(x, y, 2, x, y, r);
          glow.addColorStop(0, color);
          glow.addColorStop(1, "transparent");
          ctx.fillStyle = glow;
          ctx.globalAlpha = 0.24;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
          if (item.children) {
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.68;
            for (let i = 0; i < Math.min(90, item.count); i++) {
              const a = i * 2.39996, d = Math.sqrt((i + 0.1) / Math.min(90, item.count));
              ctx.beginPath();
              ctx.arc(x + Math.cos(a) * d * 60, y + Math.sin(a) * d * 46, i % 4 === 0 ? 1.8 : 1.2, 0, turn);
              ctx.fill();
            }
          }
        }
        let b = buttons.get(item);
        if (!b) {
          b = btn("", () => item.children ? move(item) : visit2(item.target), "dwStar");
          b.setAttribute("aria-label", describe(item));
          b.title = label3(item);
          b.append(el("i", "", symbol(item)), el("b", "", item.title));
          if (item.children) b.append(el("small", "", String(item.count)));
          b.style.setProperty("--star", "var(--" + ink(item) + ")");
          b.onfocus = b.onpointerenter = () => {
            hover = item;
            redraw();
          };
          b.onblur = b.onpointerleave = () => {
            if (hover === item) hover = void 0;
            redraw();
          };
          buttons.set(item, b);
          points.append(b);
        }
        b.style.left = x + "px";
        b.style.top = y + "px";
        b.style.width = width + "px";
        b.style.height = height + "px";
        b.dataset.dot = String(width <= 28);
        b.dataset.count = String(item.count);
        b.dataset.hit = String(hits.has(item));
        if (item.target?.kind === "event") {
          b.dataset.fresh = String(motion?.time === item.target.entry.at);
          b.dataset.promise = String(promises.has(item.target.entry));
        }
        b.style.setProperty("--depth", String(0.9 + p.depth * 0.09));
        b.setAttribute("aria-pressed", String(active2.has(item)));
      }
      ctx.globalAlpha = 1;
    }
    function show(selected2, reveal = false) {
      current2 = tree.items.get(tree.key(selected2));
      if (reveal && current2) {
        if (lens.layer !== current2.layer) delete lens.layer;
        const visible = buttons.has(current2);
        if (!visible) frameScope(current2.parent);
      }
      redraw();
    }
    function zoom(factor, x = 0, y = 0) {
      const old = lens.scale ?? 1;
      const next = clamp(old * factor, 0.38, 24);
      if (lens.scope && old * factor < 0.65) {
        frameScope(skyLevel(tree, lens).parent);
      } else {
        lens.x = clamp(x + ((lens.x ?? 0) - x) * next / old, -next * 0.62, next * 0.62);
        lens.y = clamp(y + ((lens.y ?? 0) - y) * next / old, -next * 0.62, next * 0.62);
        lens.scale = next;
      }
      changed();
      redraw();
    }
    function rotate(dx, dy) {
      const w = root.clientWidth, h = root.clientHeight;
      const anchor2 = () => skyPositions(tree, lens, w, h).spots.find((s) => s.item === current2);
      const before = current2 && w && h && (lens.scale ?? 1) > 1.1 ? anchor2() : void 0;
      lens.yaw = (lens.yaw ?? 0) + dx;
      lens.pitch = clamp((lens.pitch ?? 0.24) + dy, -1.35, 1.35);
      if (before && (lens.scale ?? 1) > 1.1) {
        const after = anchor2();
        if (after) {
          lens.x = (lens.x ?? 0) + (before.x - after.x) / w;
          lens.y = (lens.y ?? 0) + (before.y - after.y) / h;
        }
      }
      redraw();
    }
    const observer = new ResizeObserver(redraw);
    observer.observe(root);
    const theme = new MutationObserver(redraw);
    const attach = requestAnimationFrame(() => {
      const surface = root.closest(".dwTerminal");
      if (surface) theme.observe(surface, { attributes: true, attributeFilter: ["data-mode"] });
    });
    return {
      root,
      footer,
      index,
      keys,
      home,
      show,
      redraw,
      rotate,
      zoom,
      dispose: () => {
        cancelAnimationFrame(attach);
        cancelAnimationFrame(frame2);
        observer.disconnect();
        theme.disconnect();
      }
    };
  }

  // src/studio/field.ts
  var type = (t) => t.kind === "event" ? "\u4E8B\u4EF6" : t.kind === "person" ? "\u4EBA\u7269" : t.kind === "place" ? "\u5730\u70B9" : t.name.startsWith("object:") ? "\u7269\u54C1" : t.name.startsWith("faction:") ? "\u52BF\u529B" : "\u6863\u6848";
  var button = (text3, aria, run) => {
    const b = btn(text3, run);
    b.setAttribute("aria-label", aria);
    b.title = aria;
    return b;
  };
  function field3(entries, camera, locate, profile2, pin, motion, inspect2, catalog, query = "", jump) {
    const graph = neighborhood(entries, catalog);
    const label4 = graph.title;
    const root = el("div", "dwField");
    const stage = el("div", "dwViewport");
    stage.tabIndex = 0;
    stage.setAttribute("aria-label", "\u4E16\u754C\u5173\u8054\u753B\u5E03");
    const plane = el("div", "dwPlane");
    const ring = el("div", "dwDial");
    const tools = row();
    const controls = bar(el("strong", "", "\u4E16\u754C\u89C2\u6D4B"), tools);
    const readout = el("div", "dwMapReading");
    readout.setAttribute("aria-live", "polite");
    const footer = bar();
    const subject = stack();
    const tray = el("div", "dwOrbitDock");
    const center = el("div", "dwHub");
    center.tabIndex = -1;
    plane.append(ring);
    stage.append(plane);
    root.append(controls, readout, stage, footer);
    let current2;
    let anchor2;
    let page = 0;
    const history3 = camera.history ??= [];
    let x = 0, y = 0;
    let zoom = camera.zoom ?? 1;
    const lens = camera.lens ??= {};
    function remember() {
      if (!current2) return;
      history3.push({
        target: current2.kind === "event" ? { kind: "event", index: entries.indexOf(current2.entry) } : current2,
        sky: !!camera.sky,
        lens: { ...lens }
      });
      if (history3.length > 30) history3.shift();
      back.disabled = false;
    }
    const sky = worldSky(entries, graph, lens, (t) => visit2(t, true, true), remember, transform, query, motion);
    const mode = button("", "\u5207\u6362\u661F\u56FE\u4E0E\u5C40\u90E8\u5173\u8054", () => {
      camera.sky = !camera.sky;
      if (current2) draw2(current2, page);
    });
    controls.insertBefore(mode, tools);
    stage.append(sky.root);
    root.insertBefore(sky.footer, readout);
    const expand = button("\u26F6", "\u5C55\u5F00\u661F\u56FE\u753B\u5E03", () => {
      camera.expanded = !camera.expanded;
      resize();
      root.scrollIntoView({ block: "start", inline: "nearest" });
    });
    function resize() {
      const widened = !!camera.expanded;
      root.dataset.expanded = String(widened);
      expand.textContent = widened ? "\u6536\u8D77" : "\u26F6";
      expand.title = widened ? "\u6536\u8D77\u661F\u56FE\u753B\u5E03" : "\u5C55\u5F00\u661F\u56FE\u753B\u5E03";
      expand.setAttribute("aria-label", expand.title);
      expand.setAttribute("aria-pressed", String(widened));
    }
    sky.keys.append(expand);
    resize();
    const scale = button("100%", "\u91CD\u7F6E\u89C6\u91CE", () => {
      if (camera.sky) {
        sky.home();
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
        sky.zoom(d > 0 ? 1.28 : 1 / 1.28);
        return;
      }
      zoom = Math.max(0.65, Math.min(1.75, zoom + d));
      transform();
    }
    let drag;
    const touches = /* @__PURE__ */ new Map();
    const pinch = () => {
      const [a, b] = touches.values();
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(b.x - a.x, b.y - a.y) };
    };
    const pan = (dx, dy) => {
      const bound = 0.62 * (lens.scale ?? 1);
      lens.x = clamp((lens.x ?? 0) + dx / stage.clientWidth, -bound, bound);
      lens.y = clamp((lens.y ?? 0) + dy / stage.clientHeight, -bound, bound);
      sky.redraw();
    };
    const zoomAt = (amount, clientX, clientY) => {
      const r = stage.getBoundingClientRect();
      sky.zoom(amount, (clientX - r.left) / r.width - 0.5, (clientY - r.top - 12) / r.height - 0.5);
    };
    stage.addEventListener(
      "wheel",
      (e) => {
        if (!camera.sky || !e.deltaY) return;
        e.preventDefault();
        const unit2 = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stage.clientHeight : 1;
        zoomAt(Math.exp(-Math.max(-180, Math.min(180, e.deltaY * unit2)) * 28e-4), e.clientX, e.clientY);
      },
      { passive: false }
    );
    stage.onpointerdown = (e) => {
      if (camera.sky && e.pointerType === "touch") {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size === 2) {
          drag = void 0;
          for (const id2 of touches.keys()) stage.setPointerCapture(id2);
          return;
        }
      }
      if (e.button || e.target.closest("button")) return;
      drag = { id: e.pointerId, x: e.clientX - (camera.sky ? 0 : x), y: e.clientY - (camera.sky ? 0 : y) };
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove = (e) => {
      if (touches.has(e.pointerId)) {
        const before = touches.size === 2 ? pinch() : null;
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (before) {
          const now = pinch();
          if (before.d && now.d) zoomAt(now.d / before.d, before.x, before.y);
          pan(now.x - before.x, now.y - before.y);
          return;
        }
      }
      if (drag?.id !== e.pointerId) return;
      if (camera.sky) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (e.shiftKey !== !!lens.rotate && !lens.flat) sky.rotate(dx * 9e-3, dy * 8e-3);
        else pan(dx, dy);
        drag.x = e.clientX;
        drag.y = e.clientY;
        return;
      }
      x = e.clientX - drag.x;
      y = e.clientY - drag.y;
      transform();
    };
    stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = (e) => {
      touches.delete(e.pointerId);
      if (drag?.id === e.pointerId) drag = void 0;
    };
    stage.onkeydown = (e) => {
      if (e.target !== stage) return;
      if (camera.sky && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        if (e.shiftKey || lens.flat)
          pan(
            e.key === "ArrowLeft" ? 28 : e.key === "ArrowRight" ? -28 : 0,
            e.key === "ArrowUp" ? 28 : e.key === "ArrowDown" ? -28 : 0
          );
        else
          sky.rotate(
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
      else if (e.key === "0" || e.key === "Home") scale.click();
      else return;
      transform();
      e.preventDefault();
    };
    const options = [
      ...Array.from(graph.people.keys(), (name6) => ({ kind: "person", name: name6 })),
      ...Array.from(graph.sites.keys(), (name6) => ({ kind: "place", name: name6 })),
      ...Array.from(graph.entities.keys(), (name6) => ({ kind: "entity", name: name6 }))
    ];
    const picker = select(
      [["", "\u6240\u9009\u4E8B\u4EF6"], ...options.map((n, i) => [String(i), type(n) + " \xB7 " + label4(n)])],
      "",
      (v) => {
        if (v === "") {
          if (anchor2) visit2({ kind: "event", entry: anchor2 });
        } else visit2(options[Number(v)]);
      }
    );
    picker.setAttribute("aria-label", "\u805A\u7126\u4EBA\u7269\u6216\u5730\u70B9");
    const back = button("\u21B6", "\u8FD4\u56DE\u4E0A\u4E00\u8282\u70B9", () => {
      const mark = history3.pop();
      if (!mark) return;
      for (const key3 of Object.keys(lens)) delete lens[key3];
      Object.assign(lens, mark.lens);
      const t = mark.target;
      if (t.kind !== "event") visit2(t, false, mark.sky);
      else if (entries[t.index]) visit2({ kind: "event", entry: entries[t.index] }, false, mark.sky);
    });
    tools.append(back);
    if (options.length) tools.append(picker);
    tools.append(
      button("\u2212", "\u7F29\u5C0F\u753B\u5E03", () => change(-0.15)),
      scale,
      button("+", "\u653E\u5927\u753B\u5E03", () => change(0.15))
    );
    function visit2(t, push = true, global = !!camera.sky) {
      if (push) remember();
      camera.sky = global;
      if (global && push) sky.show(t, true);
      if (t.kind === "event") locate(t.entry);
      else draw2(t);
      if (global)
        requestAnimationFrame(
          () => root.querySelector(".dwStar[aria-pressed=true]")?.focus({ preventScroll: true })
        );
      else center.focus({ preventScroll: true });
    }
    function draw2(t, next = 0) {
      current2 = t;
      const global = !!camera.sky;
      mode.textContent = global ? "\u5C40\u90E8\u5173\u8054" : "\u4E09\u7EF4\u661F\u56FE";
      mode.setAttribute("aria-pressed", String(global));
      plane.hidden = footer.hidden = global;
      sky.root.hidden = !global;
      sky.footer.hidden = !global && !query;
      sky.footer.classList.toggle("dwLocalResults", !global);
      sky.index.hidden = !global && !query;
      if (global) sky.show(t);
      camera.subject = t.kind === "event" ? void 0 : t;
      page = next;
      back.disabled = !history3.length;
      picker.value = String(
        options.findIndex((o) => t.kind !== "event" && o.kind === t.kind && o.name === t.name)
      ).replace(/^-1$/, "");
      x = y = 0;
      transform();
      const links = graph.explore(t);
      const last = links.find((l) => l.target.kind === "event")?.target;
      const context = t.kind === "event" ? t.entry : last?.kind === "event" ? last.entry : void 0;
      const line = t.kind === "event" ? "T" + t.entry.at + " \xB7 " + t.entry.name : type(t) + " \xB7 " + label4(t);
      const transition = context?.scene?.changes.find((c) => c.at === context.at)?.text;
      const dossier = t.kind !== "event" ? graph.records.get(nodeRef(t.kind, t.name)) : void 0;
      const excerpt = t.kind === "event" ? context?.text : dossier?.summary || context && "T" + context.at + " \xB7 " + context.name + "\u3000" + context.text;
      const heading2 = button("", "\u67E5\u770B\u6240\u9009\u8282\u70B9\u8BE6\u60C5", () => {
        const panel2 = t.kind === "event" ? tray.nextElementSibling : tray;
        if (panel2 instanceof HTMLElement) {
          panel2.tabIndex = -1;
          panel2.focus({ preventScroll: true });
          panel2.scrollIntoView({ block: "start", inline: "nearest" });
        }
      });
      heading2.append(el("b", "", line), el("span", "", "\u8BE6\u60C5 \u2193"));
      readout.replaceChildren(heading2);
      if (excerpt) readout.append(el("p", "", excerpt));
      if (transition && transition !== excerpt) readout.append(el("small", "", transition));
      const columns = [links.filter((l) => l.side === 0), links.filter((l) => l.side === 1)];
      const pages = Math.max(1, ...columns.map((l) => Math.ceil(l.length / 4)));
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 1000 300");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      plane.replaceChildren(ring, svg, center);
      const meta = t.kind === "event" ? "T" + t.entry.at + " / " + t.entry.track : t.kind === "person" ? graph.here.get(t.name) ?? "\u4EBA\u7269" : type(t);
      center.replaceChildren(el("small", "", meta), el("b", "", label4(t)));
      center.title = label4(t);
      center.setAttribute("aria-live", "polite");
      const counts = columns.map((l) => l.slice(page * 4, page * 4 + 4));
      counts.forEach(
        (items, i) => items.forEach(({ target, caption }, j) => {
          const py = 150 + (j - (items.length - 1) / 2) * 68;
          const edge = document.createElementNS(svg.namespaceURI, "path");
          edge.setAttribute(
            "d",
            i ? "M 500 150 C 635 150 620 " + py + " 760 " + py : "M 500 150 C 365 150 380 " + py + " 240 " + py
          );
          edge.setAttribute("vector-effect", "non-scaling-stroke");
          edge.setAttribute("class", target.kind);
          svg.append(edge);
          const text3 = caption + " \xB7 " + (target.kind === "event" ? "T" + target.entry.at : type(target));
          const node = button("", text3 + " \xB7 " + label4(target), () => visit2(target));
          node.className = "dwSatellite " + target.kind;
          node.style.top = py / 3 + "%";
          node.style.left = i ? "83%" : "17%";
          node.append(el("small", "", text3), el("b", "", label4(target)));
          plane.append(node);
        })
      );
      subject.replaceChildren();
      tray.hidden = t.kind === "event";
      if (t.kind !== "event") {
        subject.append(hint(type(t)), title(label4(t)));
        const ref = nodeRef(t.kind, t.name);
        if (dossier?.summary) subject.append(el("p", "prose", dossier.summary));
        if (dossier?.aliases?.length) subject.append(hint("\u522B\u540D \xB7 " + dossier.aliases.join("\u3001")));
        if (tray.parentElement) tray.parentElement.scrollTop = 0;
        if (t.kind === "person") {
          const site = graph.here.get(t.name);
          if (site) subject.append(hint("\u5F53\u524D\u72B6\u6001 \xB7 " + label4({ kind: "place", name: site })));
          if (profile2) subject.append(btn("\u67E5\u770B" + label4(t) + "\u7684\u8D44\u6599", () => profile2(t.name)));
        } else if (inspect2)
          subject.append(btn("\u6253\u5F00\u6863\u6848 \u2197", () => inspect2(t.kind === "place" ? "location:" + t.name : t.name)));
        const related = links.filter((l) => l.target.kind !== "event");
        if (related.length) {
          subject.append(hint("\u5173\u8054\u5BF9\u8C61 \xB7 " + related.length));
          for (const l of related)
            subject.append(btn(l.caption + " \xB7 " + label4(l.target), () => visit2(l.target)));
        }
        const notes = catalog?.notes.filter((m) => t.kind === "person" && m.actor === t.name) ?? [];
        if (notes.length) {
          subject.append(hint("\u5DF2\u6536\u5230\u7684\u8BB0\u5FC6 \xB7 " + notes.length));
          for (const m of notes.slice(-4).reverse())
            subject.append(el("p", "prose", "T" + m.at + "\u3000" + m.note));
        }
        const mentions = catalog?.mentions.filter((m) => m.ref === ref) ?? [];
        if (mentions.length) {
          const list4 = el("details", "", el("summary", "", "\u6587\u5B57\u63D0\u53CA \xB7 " + mentions.length));
          list4.setAttribute("open", "");
          for (const m of mentions) {
            const entry = graph.byId.get(m.event);
            if (m.passage && jump) list4.append(btn(m.source + " \xB7 " + m.quote, () => jump(m.passage)));
            else if (entry) list4.append(btn(m.source + " \xB7 " + m.quote, () => visit2({ kind: "event", entry })));
          }
          subject.append(list4);
        }
        const refs2 = graph.namesByKind[t.kind].get(t.name);
        if (refs2?.size) subject.append(hint("\u8FD1\u671F\u8BB0\u5F55"));
        for (const v of [...refs2 ?? []].reverse().slice(0, 5))
          subject.append(btn("T" + v.at + " \xB7 " + v.name, () => visit2({ kind: "event", entry: v })));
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
    function show(v, restore = false, reveal = false) {
      if (v && camera.sky && reveal) {
        remember();
        sky.show({ kind: "event", entry: v }, true);
      }
      anchor2 = v;
      const saved = camera.subject;
      if (restore && saved && graph.namesByKind[saved.kind]?.has(saved.name)) draw2(saved);
      else if (v) draw2({ kind: "event", entry: v });
      else if (options[0]) draw2(options[0]);
      else if (entries[0]) draw2({ kind: "event", entry: entries[0] });
    }
    if (pin) {
      const action3 = btn("\u5F15\u7528\u5230\u5BF9\u8BDD", () => current2 && pin(current2), "dwAssign");
      controls.append(action3);
    }
    if (motion?.changes.length) {
      const strip = el("div", "dwChanges");
      strip.setAttribute("aria-label", "\u672C\u523B\u52A8\u5411\u4E0E\u4F0F\u7B14");
      strip.append(el("small", "", "T" + motion.time));
      for (const c of motion.changes) {
        const b = btn(c.text, () => visit2({ kind: "event", entry: c.entry }), c.kind);
        b.title = c.text + " \xB7 \u67E5\u770B\u4F9D\u636E";
        strip.append(b);
      }
      root.append(strip);
    }
    tray.append(subject);
    return { root, show, tray, dispose: sky.dispose };
  }

  // src/knowledge/eventScenes.ts
  var clipped = (s, n = 128) => s.length > n ? s.slice(0, n) + "\u2026" : s;
  function eventScenes(view2, time4 = view2.through, tracks = storyTracks(view2)) {
    const p = view2.project;
    const result2 = /* @__PURE__ */ new Map();
    const proof = eventEvidence(view2, time4);
    const names3 = new Map(p.entities?.map((e) => [e.kind + ":" + e.id, e.name]));
    const label4 = (ref) => names3.get(ref) ?? ref.slice(ref.indexOf(":") + 1);
    const person = (id2) => label4("character:" + id2);
    const line = (key3) => key3 === "\u6B63\u6587" ? "\u660E\u7EBF" : label4("thread:" + key3);
    const render = (d) => {
      const who = [d.actor, d.person].filter((n) => !!n).map(person).join(" \u2192 ");
      const position2 = d.key.startsWith("\u4F4D\u7F6E/");
      const holding = d.key.startsWith("\u6301\u6709/");
      const key3 = d.kind === "relation" ? d.key.split(" \u2192 ").map(label4).join(" \u2192 ") : position2 ? person(d.key.slice(3)) + "\u7684\u4F4D\u7F6E" : holding ? label4("object:" + d.key.slice(3)) + "\u7684\u6301\u6709\u4EBA" : d.key;
      const value3 = (v) => typeof v === "string" && position2 ? label4("location:" + v) : typeof v === "string" && holding ? person(v) : String(v);
      const from = d.before === void 0 ? "\u672A\u5B9A" : value3(d.before);
      const to = d.conflict ? "\u8BF4\u6CD5\u51B2\u7A81" : d.after === void 0 ? "\u89E3\u9664" : value3(d.after);
      return clipped(
        [who, d.kind === "belief" ? "\u76F8\u4FE1" : "", key3, from + " \u2192 " + to].filter(Boolean).join(" \xB7 "),
        180
      );
    };
    const tied = /* @__PURE__ */ new Map();
    for (const r of p.relations ?? [])
      if (r.event) {
        const list4 = tied.get(r.event) ?? [];
        list4.push({ from: r.from, to: r.to, label: r.label, ended: r.ended });
        tied.set(r.event, list4);
      }
    const at = new Map(view2.events.filter((e) => e.at <= time4).map((e) => [e.id, e.at]));
    for (const e of view2.events) {
      if (e.at > time4) continue;
      const credits = /* @__PURE__ */ new Map();
      const include = (ref, role) => {
        if (!credits.has(ref)) credits.set(ref, { ref, name: label4(ref), role });
      };
      if (e.actor) include("character:" + e.actor, "\u884C\u52A8\u8005");
      const ties = e.status === "success" ? [...tied.get(e.id) ?? []] : [];
      if (e.status === "success" && e.fragment?.relation) {
        const [a, b, role] = e.fragment.relation;
        ties.push({ from: "character:" + a, to: "character:" + b, label: role });
      }
      const moments = [];
      for (const b of tracks.beats.get(e.id) ?? []) {
        const h = b.history?.kind === "scene" ? b.history : void 0;
        const steps = stepsOf(b).filter((s) => stepSource(b, s) === "event:" + e.id);
        const last = b.sources.every((s) => (at.get(sourceId(s)) ?? Infinity) <= e.at);
        if (b.place) include(b.place, "\u573A\u5730");
        if (b.sources.length === 1) {
          for (const r of b.cast ?? []) include(r.ref, r.role);
          for (const id2 of h?.present ?? []) include("character:" + id2, "\u5728\u573A");
        }
        for (const s of steps) {
          if (s.actor) include("character:" + s.actor, s.kind === "dialogue" ? "\u53D1\u8A00" : "\u53C2\u4E0E");
          for (const r of s.links ?? []) include(r.ref, r.role);
        }
        const display = (s) => {
          if (!s.actor) return s.text;
          const name6 = person(s.actor);
          if (s.kind === "dialogue") return name6 + "\u8BF4\u201C" + s.text + "\u201D";
          return s.text.startsWith(name6) ? s.text : name6 + " \xB7 " + s.text;
        };
        const performance2 = steps.filter((s) => s.kind === "action" || s.kind === "dialogue");
        const cues2 = performance2.length ? performance2 : steps;
        const action3 = cues2.length ? [cues2[0], ...cues2.length > 1 ? [cues2.at(-1)] : []].map((s) => clipped(display(s), 78)).join(cues2.length > 2 ? " \u2026 " : " ") : last ? clipped(b.history?.kind === "note" ? b.history.text ?? b.choice : b.choice) : void 0;
        moments.push({
          beat: b.id,
          title: b.title ?? h?.heading ?? clipped(action3 ?? b.id, 36),
          heading: h?.heading,
          action: action3,
          end: last && h?.end ? clipped(h.end) : void 0
        });
      }
      for (const tie of ties) {
        include(tie.from, "\u5173\u7CFB\u8D77\u70B9");
        include(tie.to, "\u5173\u7CFB\u5BF9\u8C61");
      }
      const actual = proof.get(e.id)?.changes ?? [];
      for (const d of actual)
        if (d.kind === "fact" && d.key.startsWith("\u6301\u6709/")) {
          const item = "object:" + d.key.slice(3);
          if (names3.has(item)) include(item, "\u6301\u6709\u53D8\u5316");
          if (typeof d.after === "string" && names3.has("character:" + d.after))
            include("character:" + d.after, "\u6301\u6709\u4EBA");
        }
      const changes = actual.map((d) => ({ at: d.at, kind: d.kind, text: render(d) }));
      const deliveries = e.messages.flatMap((m) => {
        const delivered = e.at + (m.delay ?? 0);
        return delivered <= time4 ? [{ at: delivered, to: person(m.to), via: m.via }] : [];
      });
      result2.set(e.id, {
        actor: e.actor && person(e.actor),
        tracks: tracks.lanes(e).map(line),
        moments,
        credits: [...credits.values()],
        changes,
        ties,
        deliveries
      });
    }
    return result2;
  }
  function eventLabel(e) {
    const fallback = e.at === 0 && !e.actor && Object.keys(e.sets).length ? "\u5F00\u7BC7\u8BBE\u5B9A" : e.id;
    return e.fragment?.title ?? e.decision?.rule ?? fallback;
  }
  function sceneHeadline(scene2, fallback) {
    return scene2.moments[0]?.title ?? fallback;
  }
  function sceneSummary(scene2, fallback = "") {
    return scene2.moments[0]?.action || fallback || scene2.changes[0]?.text || "";
  }
  function sceneConsequences(scene2, time4) {
    const changed = scene2.changes.filter((d) => d.at <= time4).map((d) => d.text);
    const receipts = scene2.deliveries.filter((m) => m.at <= time4).map((m) => "T" + m.at + "\u3000" + m.to + " \u6536\u5230 \xB7 " + m.via);
    return [...changed, ...receipts];
  }

  // src/knowledge/atlasIndex.ts
  function storyChapters(view2, time4 = view2.through) {
    const times = passageTimes(view2);
    return chaptersOf(publishedPages(view2.project).filter((p) => (times.get(p.id) ?? Infinity) <= time4)).map(
      (c) => ({ title: c.title, events: [...new Set(c.items.map((p) => p.event))] })
    );
  }
  function atlasIndex(view2, time4, viewer, map) {
    if (viewer) return;
    const { nodes, edges } = frame(map ?? network(view2, false), time4, false);
    const dossiers = [...nodes.values()].map(({ ref, name: name6, summary, aliases, registered }) => ({
      ref,
      name: name6,
      summary,
      aliases,
      registered
    }));
    const ties = [...edges.values()].flatMap(
      (pair) => pair.current.map(({ from, to, at, source, label: label4, event }) => ({ from, to, at, source, label: label4, event }))
    );
    const mentions = [];
    const evidence2 = /* @__PURE__ */ new Set();
    const notes = [];
    const words = /* @__PURE__ */ new Map();
    for (const d of dossiers) {
      if (!d.registered) continue;
      for (const word of [d.name, ...d.aliases ?? []]) {
        if (word.length < 2) continue;
        words.set(word, words.has(word) && words.get(word) !== d.ref ? null : d.ref);
      }
    }
    const byFirst = /* @__PURE__ */ new Map();
    for (const name6 of words.keys()) {
      const list4 = byFirst.get(name6[0]) ?? [];
      list4.push(name6);
      byFirst.set(name6[0], list4);
    }
    for (const list4 of byFirst.values()) list4.sort((a, b) => b.length - a.length);
    const scan = (text3, event, source, passage2) => {
      const seen2 = /* @__PURE__ */ new Set();
      for (let i = 0; i < text3.length; i++) {
        const word = byFirst.get(text3[i])?.find((w) => text3.startsWith(w, i));
        if (!word) continue;
        const ref = words.get(word);
        if (ref && !seen2.has(ref)) {
          seen2.add(ref);
          const quote = text3.slice(Math.max(0, i - 34), i + word.length + 45);
          const key3 = JSON.stringify([ref, event, passage2, quote]);
          if (!evidence2.has(key3)) {
            evidence2.add(key3);
            mentions.push({ ref, event, source, passage: passage2, quote });
          }
        }
        i += word.length - 1;
      }
    };
    for (const e of view2.events) {
      if (e.at > time4) continue;
      if (e.fragment) scan([e.fragment.title, e.fragment.detail].filter(Boolean).join(" \xB7 "), e.id, "\u4E8B\u4EF6");
      for (const m of e.messages) {
        const at = e.at + (m.delay ?? 0);
        if (at > time4) continue;
        if (m.memory?.note) notes.push({ actor: m.to, at, note: m.memory.note });
        if (m.fragment || m.memory?.note)
          scan(
            [m.fragment?.title, m.fragment?.detail, m.memory?.note].filter(Boolean).join(" \xB7 "),
            e.id,
            "T" + at + " \u5DF2\u9001\u8FBE"
          );
      }
    }
    const times = passageTimes(view2);
    for (const p of publishedPages(view2.project))
      if ((times.get(p.id) ?? Infinity) <= time4) scan(p.text, p.event, p.chapter ?? "\u6B63\u6587", p.id);
    notes.sort((a, b) => a.at - b.at);
    return { dossiers, ties, chapters: storyChapters(view2, time4), mentions, notes };
  }

  // src/knowledge/selection.ts
  function visibleEntries(view2, time4, viewer) {
    const scenes = viewer ? void 0 : eventScenes(view2, time4);
    const sources2 = viewer ? void 0 : authorSources(view2.events, view2.project);
    const log = { ...view2, world: view2.project.world, branch: view2.project.branch };
    return viewer ? observe(log, viewer, time4).map((o) => ({
      at: o.at,
      name: o.fragment?.title ?? o.via,
      track: o.fragment?.track ?? "\u6D88\u606F",
      text: [o.memory?.note, o.fragment?.detail].filter(Boolean).join(" \xB7 ") || JSON.stringify(o.beliefs),
      positions: o.beliefs,
      relation: o.fragment?.relation
    })) : view2.events.filter((e) => e.at <= time4).map((e) => {
      const scene2 = scenes.get(e.id);
      return {
        scene: scene2,
        at: e.at,
        name: sceneHeadline(scene2, eventLabel(e)),
        track: scene2.moments.length ? scene2.tracks.join(" / ") : e.fragment?.track ?? e.goal ?? scene2.actor ?? "\u4E16\u754C",
        text: sceneSummary(scene2, e.fragment?.detail),
        relation: e.fragment?.relation,
        recipients: [
          ...new Set(e.messages.filter((m) => e.at + (m.delay ?? 0) <= time4).map((m) => m.to))
        ],
        event: {
          ...e,
          informedBy: sources2(e),
          messages: e.messages.filter((m) => e.at + (m.delay ?? 0) <= time4)
        }
      };
    });
  }

  // src/studio/atlas.ts
  function revealMoment(button2) {
    const clip = button2.closest(".scroll");
    const label4 = button2.closest("tr")?.firstElementChild;
    if (!clip || !label4) return;
    const start2 = label4.getBoundingClientRect().right + 4;
    const end = clip.getBoundingClientRect().left + clip.clientLeft + clip.clientWidth - 4;
    const rect = button2.getBoundingClientRect();
    if (rect.left < start2 || rect.width > end - start2) clip.scrollLeft += rect.left - start2;
    else if (rect.right > end) clip.scrollLeft += rect.right - end;
  }
  function network2(people, entries, focus, choose, display) {
    const wrap = stack();
    const all = entries.filter((e) => e.relation && (!focus || e.relation.slice(0, 2).includes(focus)));
    const neighbors = new Set(all.flatMap((e) => e.relation.slice(0, 2)));
    const group2 = focus ? [focus, ...people.filter((n) => neighbors.has(n) && n !== focus)] : people;
    const names3 = group2.slice(0, 12);
    const pairs2 = /* @__PURE__ */ new Map();
    for (const e of all) {
      const [source, target] = e.relation;
      if (!names3.includes(source) || !names3.includes(target) || source === target) continue;
      const key3 = JSON.stringify([source, target]);
      if (!pairs2.has(key3)) pairs2.set(key3, []);
      pairs2.get(key3).push(e);
    }
    wrap.append(
      hint(
        group2.length + " \u4EBA \xB7 " + all.length + " \u6761\u8BB0\u5F55\u3000" + (focus ? "\u518D\u6B21\u70B9\u51FB\u9009\u4E2D\u4EBA\u7269\u53D6\u6D88\u805A\u7126" : "\u70B9\u51FB\u4EBA\u7269\u805A\u7126\u5173\u8054\u4E8B\u4EF6")
      )
    );
    if (group2.length > 12) wrap.append(hint("\u56FE\u4E2D\u663E\u793A\u524D 12 \u4EBA\u3002\u4E0B\u65B9\u5217\u8868\u4FDD\u7559\u5168\u90E8\u5173\u7CFB\uFF0C\u53EF\u9009\u62E9\u4EBA\u7269\u805A\u7126\u3002"));
    const small = names3.length <= 2;
    const w = small ? 420 : Math.max(540, names3.length * 84), h = small || focus && names3.length === 3 ? 108 : Math.max(242, w * 0.49);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-label", "\u4EBA\u7269\u5173\u7CFB\uFF0C\u7BAD\u5934\u4ECE\u53D1\u8D77\u4EBA\u6307\u5411\u5BF9\u8C61\uFF0C\u4E0B\u65B9\u6709\u9010\u9879\u6587\u5B57\u8BB0\u5F55");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.style.minWidth = Math.round(w * 0.8) + "px";
    svg.style.maxWidth = Math.round(w * 1.15) + "px";
    svg.style.width = "100%";
    svg.style.fontSize = "14px";
    svg.style.display = "block";
    svg.style.margin = "auto";
    function shape4(tag, attrs, text3 = "") {
      const element = document.createElementNS(svg.namespaceURI, tag);
      for (const [k, v] of Object.entries(attrs)) element.setAttribute(k, String(v));
      element.textContent = text3;
      svg.append(element);
      return element;
    }
    const pos = new Map(
      names3.map((name6, i) => {
        const angle = 2 * Math.PI * (focus ? i - 1 : i) / Math.max(1, names3.length - (focus ? 1 : 0));
        const center = !small && name6 === focus || names3.length === 1;
        if (small && names3.length === 2) return [name6, [i === 0 ? 76 : w - 76, h / 2]];
        return [
          name6,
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
      const path = shape4("path", {
        d: `M ${x} ${y} Q ${mx + dx * 2} ${my + dy * 2} ${u} ${v}`,
        stroke: "var(--rule,#87a69b)",
        fill: "none",
        "stroke-width": group3.length === 1 ? 1.6 : 3
      });
      const note2 = document.createElementNS(svg.namespaceURI, "title");
      note2.textContent = a + " \u2192 " + b + " \xB7 " + k + " \xB7 " + group3.length + " \u6761";
      path.append(note2);
      const point = (t) => ({
        x: x + (u - x) * t + 4 * t * (1 - t) * dx,
        y: y + (v - y) * t + 4 * t * (1 - t) * dy
      });
      const tip = point(0.73);
      const angle = Math.atan2(v - y - 1.84 * dy, u - x - 1.84 * dx) * 180 / Math.PI;
      shape4("path", {
        d: "M -5 -4 L 5 0 L -5 4 Z",
        fill: "var(--mark,#38857b)",
        transform: `translate(${tip.x} ${tip.y}) rotate(${angle})`
      });
      const label4 = short(k, 6) + (group3.length > 1 ? " \xD7" + group3.length : "");
      const width = 14 + Array.from(label4).length * 14;
      const spot = [0.5, 0.35, 0.61].map(point).find(
        (p) => !occupied.some(
          (box) => Math.abs(box.x - p.x) < (width + box.width) / 2 + 3 && Math.abs(box.y - p.y) < box.height / 2 + 14
        )
      );
      if (!spot) continue;
      occupied.push({ ...spot, width, height: 24 });
      labels3.push(() => {
        shape4("rect", {
          x: spot.x - width / 2,
          y: spot.y - 12,
          width,
          height: 24,
          rx: 12,
          fill: "var(--focus-fill,#e3efe7)"
        });
        shape4("text", { x: spot.x, y: spot.y + 5, "text-anchor": "middle", fill: "var(--ink,#15574e)" }, label4);
      });
    }
    for (const draw2 of labels3) draw2();
    for (const [name6, [x, y]] of pos) {
      const label4 = short(display(name6), 7);
      const width = Math.max(68, Array.from(label4).length * 15 + 20);
      const box = shape4("rect", {
        cursor: "pointer",
        x: x - width / 2,
        y: y - 20,
        width,
        height: 40,
        rx: 18,
        fill: name6 === focus ? "var(--accent,#975a25)" : "var(--mark,#225753)"
      });
      const n = shape4(
        "text",
        { x, y: y + 5, "text-anchor": "middle", fill: "white", role: "button", tabindex: 0, cursor: "pointer" },
        label4
      );
      n.setAttribute("aria-label", display(name6));
      n.setAttribute("aria-pressed", String(name6 === focus));
      const pick3 = () => choose(name6 === focus ? "" : name6);
      n.addEventListener("click", pick3);
      box.addEventListener("click", pick3);
      n.addEventListener("keydown", (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          pick3();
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
    function filterMenu(label4, options, value3, change) {
      const control = select(options, value3, (next) => {
        const focused = document.activeElement === control;
        change(next);
        if (focused && !control.isConnected) {
          const nextControl = root.querySelector('select[aria-label="' + label4 + '"]');
          nextControl?.focus({ preventScroll: true });
        }
      });
      control.setAttribute("aria-label", label4);
      return control;
    }
    const dossiers = new Map(p.entities?.map((e) => [e.kind + ":" + e.id, e.name]));
    const display = (id2) => dossiers.get("character:" + id2) ?? id2;
    const actors = [
      ...new Set(
        [
          ...sim.events.flatMap((e) => [
            e.actor,
            ...e.messages.map((m) => m.to),
            ...e.fragment?.relation?.slice(0, 2) ?? []
          ]),
          ...p.goals.map((g) => g.actor),
          ...(p.entities ?? []).filter((e) => e.kind === "character").map((e) => e.id)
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
    const search2 = document.createElement("input");
    search2.value = filter;
    search2.placeholder = "\u641C\u7D22\u4E8B\u4EF6\u3001\u4EBA\u7269\u3001\u573A\u5730\u3001\u9053\u5177\u2026";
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
    let author;
    let projection;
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
      if (view2.camera) {
        delete view2.camera.history;
        delete view2.camera.lens;
      }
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
    search2.oninput = () => {
      replay?.pause();
      filter = search2.value;
      view2.offset = 0;
      view2.back = void 0;
      render();
    };
    root.append(
      bar(
        row(title("\u4E16\u754C\u65F6\u95F4"), stamp, range, ...replay ? [replay.controls] : []),
        row(
          search2,
          filterMenu(
            "\u89C2\u5BDF\u89C6\u89D2",
            [["", "\u4F5C\u8005\u5168\u77E5"], ...actors.map((a) => [a, display(a) + " \u6240\u77E5"])],
            viewer,
            (v) => {
              replay?.pause();
              viewer = v;
              filter = search2.value = "";
              view2.order = false;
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
    search2.setAttribute("aria-label", "\u7B5B\u9009\u4E8B\u4EF6");
    function render() {
      Object.assign(view2, { time: time4, viewer, focus, filter });
      const keyOf = (v) => v.event?.id ?? JSON.stringify([v.name, v.at, v.track, v.text]);
      stamp.textContent = "T" + time4;
      if (!projection || projection.time !== time4 || projection.viewer !== viewer) {
        const data2 = visibleEntries(sim, time4, viewer);
        const catalog2 = view2.camera && !viewer ? atlasIndex(sim, time4, viewer, author ??= network(sim, false)) : void 0;
        projection = { time: time4, viewer, data: data2, catalog: catalog2 };
      }
      const { data, catalog } = projection;
      const shown = data.filter(
        (e) => !filter || [
          e.name,
          e.track,
          e.text,
          e.event?.actor,
          ...e.relation ?? [],
          ...e.scene?.credits.flatMap((c) => [c.name, c.ref, c.role]) ?? [],
          ...e.scene?.moments.flatMap((m) => [m.title, m.action, m.heading, m.end]) ?? [],
          ...e.scene?.changes.map((d) => d.text) ?? []
        ].some((v) => v?.toLocaleLowerCase().includes(filter.toLocaleLowerCase()))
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
          filter = search2.value = "";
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
        const key3 = entry.at + "/" + entry.track;
        if (!cells.has(key3)) cells.set(key3, []);
        cells.get(key3).push(entry);
      }
      const ties = shown.flatMap((entry) => {
        if (!entry.scene) return entry.relation ? [entry] : [];
        return entry.scene.ties.flatMap(
          (t) => t.from.startsWith("character:") && t.to.startsWith("character:") ? [
            {
              ...entry,
              relation: [t.from.slice(10), t.to.slice(10), (t.ended ? "\u89E3\u9664 \xB7 " : "") + t.label]
            }
          ] : []
        );
      });
      const people = [
        ...new Set(
          shown.flatMap(
            (e) => [
              ...e.relation?.slice(0, 2) ?? [],
              e.event?.actor,
              ...e.scene?.credits.filter((c) => c.ref.startsWith("character:")).map((c) => c.ref.slice(10)) ?? []
            ].filter((s) => !!s)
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
      const side2 = panel();
      release?.();
      const scene2 = view2.camera && (data.length || catalog?.dossiers.length) ? field3(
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
        {
          time: time4,
          changes: changesAt(sim, data, time4, viewer).filter((c) => !filter || shown.includes(c.entry))
        },
        viewer ? void 0 : view2.inspectRef,
        catalog,
        filter,
        viewer ? void 0 : jump
      ) : void 0;
      release = scene2?.dispose;
      function inspect2(v, restore = false, reveal = false) {
        scene2?.show(v, restore, reveal);
        if (side2.parentElement?.classList.contains("dwInspector")) side2.parentElement.scrollTop = 0;
        active2 = v;
        view2.key = keyOf(v);
        for (const b of table.querySelectorAll("button")) b.classList.remove("active");
        const node = buttons.get(v);
        node?.classList.add("active");
        table.querySelector(".currentLane")?.classList.remove("currentLane");
        node?.closest("tr")?.classList.add("currentLane");
        side2.replaceChildren(hint("T" + v.at + "\u3000/\u3000" + v.track), title(v.name), el("p", "prose", v.text));
        const e = v.event;
        if (!e) return;
        const info = v.scene;
        if (info) {
          const first = info.moments[0];
          const links = row();
          links.classList.add("dwAtlasLinks");
          if (view2.openLine) links.append(btn("\u4E16\u754C\u7EBF\u5B9A\u4F4D \u2197", () => view2.openLine(e.id, e.at)));
          if (view2.openScene && first) links.append(btn("\u9605\u8BFB\u5267\u672C \u2197", () => view2.openScene(first.beat)));
          const when = hint("T" + v.at + "\u3000/\u3000" + v.track + (info.actor ? "\u3000\xB7\u3000" + info.actor : ""));
          const name6 = title(v.name);
          side2.replaceChildren(when, name6);
          side2.setAttribute("aria-label", "\u6240\u9009\u4E8B\u4EF6");
          if (first?.heading && first.heading !== v.name) side2.append(hint(first.heading));
          if (links.childElementCount) side2.append(links);
          if (v.text) side2.append(el("p", "prose", v.text));
          if (first?.end) side2.append(el("p", "dwEventEnding", first.end));
          for (const m of info.moments.slice(1)) {
            const more = el(
              "details",
              "dwOtherScene",
              el("summary", "", "\u540C\u4E00\u4E8B\u4EF6 \xB7 " + m.title),
              el("p", "prose", m.action ?? "")
            );
            if (view2.openScene) more.append(btn("\u9605\u8BFB\u8FD9\u573A \u2197", () => view2.openScene(m.beat)));
            side2.append(more);
          }
          if (info.credits.length) {
            const list4 = el("div", "dwCredits");
            for (const c of info.credits) {
              const who = c.name + " \xB7 " + c.role;
              list4.append(
                view2.inspectRef && dossiers.has(c.ref) ? btn(who, () => view2.inspectRef(c.ref)) : el("span", "", who)
              );
            }
            side2.append(list4);
          }
          const consequences2 = sceneConsequences(info, time4);
          if (consequences2.length) {
            const changes = el("div", "dwEventChanges", el("b", "", "\u5B9E\u9645\u53D8\u5316\u4E0E\u6D88\u606F"));
            for (const item of consequences2.slice(0, 6)) changes.append(el("p", "", item));
            if (consequences2.length > 6)
              changes.append(hint("\u53E6\u6709 " + (consequences2.length - 6) + " \u9879\uFF0C\u89C1\u4E8B\u4EF6\u8BB0\u5F55"));
            side2.append(changes);
          } else if (first) side2.append(hint("\u5DF2\u8BB0\u5F55\u73B0\u573A\uFF0C\u672A\u767B\u8BB0\u72B6\u6001\u53D8\u5316\u6216\u6D88\u606F\u9001\u8FBE\u3002"));
        }
        side2.append(
          row(
            pill(
              e.status === "success" ? "\u6210\u529F" : e.status === "failed" ? "\u53D7\u963B" : "\u8FC7\u671F",
              e.status !== "success"
            ),
            ...view2.inspectEvent ? [btn("\u67E5\u770B\u4E8B\u4EF6\u8D44\u6599", () => view2.inspectEvent(e.id))] : []
          )
        );
        if (e.decision) side2.append(hint("\u8BA1\u5212\u3000" + e.decision.steps.join(" \u2192 ")));
        for (const issue of e.issues)
          side2.append(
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
        if (!info) for (const [k, value3] of Object.entries(e.sets)) side2.append(bar(k, pill(String(value3))));
        function refs2(label4, ids) {
          if (!ids.length) return;
          const links = row(hint(label4));
          for (const id2 of ids) {
            const target = data.find((item) => item.event?.id === id2);
            if (target)
              links.append(
                btn(target.name, () => {
                  locate(target);
                })
              );
          }
          side2.append(links);
        }
        refs2("\u524D\u56E0", e.causes);
        refs2("\u6D88\u606F\u6765\u6E90", e.informedBy);
        const events = data.flatMap((item) => item.event ? [item.event] : []);
        refs2("\u5F71\u54CD", impact({ ...log, events }, [e.id]).affected.slice(1));
        const refsInText = p.passages.filter((t) => t.event === e.id);
        for (const t of refsInText)
          side2.append(
            btn(
              refsInText.length === 1 ? "\u67E5\u770B\u539F\u6587" : "\u7B2C " + (p.passages.indexOf(t) + 1) + " \u6BB5 \xB7 " + t.text.slice(0, 20),
              () => jump(t.id)
            )
          );
        side2.append(details("\u4E8B\u4EF6\u8BB0\u5F55", e));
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
                inspect2(item, false, true);
                scene2?.root.scrollIntoView({ block: "nearest" });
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
      const selected = (filter ? data : recent).find((v) => keyOf(v) === view2.key) ?? recent.at(-1);
      if (selected) inspect2(selected, true);
      else {
        scene2?.show(void 0, true);
        side2.append(
          hint(filter ? "\u6CA1\u6709\u5339\u914D\u4E8B\u4EF6\uFF0C\u53EF\u5728\u661F\u56FE\u4E2D\u67E5\u627E\u6863\u6848\u3002" : "\u5F53\u524D\u8303\u56F4\u6682\u65E0\u8BB0\u5F55\u3002\u8BD5\u8BD5\u63A8\u8FDB\u65F6\u95F4\u6216\u6DFB\u52A0\u4E8B\u4EF6\u3002")
        );
      }
      const facts2 = viewer ? beliefs(log.events, viewer, time4) : snapshot(log, time4);
      if (!people.includes(focus)) focus = "";
      view2.focus = focus;
      function selectPerson(n) {
        focus = n;
        if (view2.camera) view2.camera.subject = n ? { kind: "person", name: n } : void 0;
        render();
      }
      const relations = panel(
        bar(
          title("\u4E8B\u4EF6\u4E2D\u7684\u4EBA\u7269\u4E92\u52A8"),
          filterMenu(
            "\u7B5B\u9009\u4E92\u52A8\u4EBA\u7269",
            [["", "\u5168\u90E8\u4EBA\u7269"], ...people.map((n) => [n, viewer ? n : display(n)])],
            focus,
            selectPerson
          )
        )
      );
      if (!viewer && focus && view2.inspectPerson)
        relations.append(btn("\u67E5\u770B" + display(focus) + "\u7684\u8D44\u6599", () => view2.inspectPerson(focus)));
      if (ties.length) {
        relations.append(network2(people, ties, focus, selectPerson, viewer ? (name6) => name6 : display));
        const records = stack();
        records.classList.add("relationshipHistory");
        for (const v of ties.filter((v2) => v2.relation && (!focus || v2.relation.slice(0, 2).includes(focus)))) {
          const [a, b, k] = v.relation;
          records.append(
            bar(
              viewer ? a + " \u2192 " + b : display(a) + " \u2192 " + display(b),
              pill(k),
              btn("T" + v.at + " \xB7 " + v.name, () => {
                locate(shown.find((s) => s.event && s.event === v.event) ?? v);
                side2.scrollIntoView({ block: "nearest" });
              })
            )
          );
        }
        if (records.childElementCount) relations.append(records);
      } else
        relations.append(
          hint(
            "\u6B64\u8303\u56F4\u6CA1\u6709\u4E8B\u4EF6\u7ED1\u5B9A\u7684\u4EBA\u7269\u5173\u7CFB\u53D8\u5316\u3002\u5728\u573A\u4E0E\u5BF9\u8BDD\u53EF\u5728\u4E8B\u4EF6\u8BE6\u60C5\u4E2D\u67E5\u770B\u3002" + (view2.inspectPerson ? "\u67E5\u770B\u8BBE\u5B9A\u4E0E\u52BF\u529B\u8BF7\u5207\u6362\u5230\u300C\u5173\u7CFB\u300D\u3002" : "")
          )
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
          const next = goalProgress(p, log.events, g, time4);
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
                btn("T" + v.at + " \xB7 " + v.name, () => inspect2(v, false, true))
              )
            );
        });
        const off = recent.filter((v) => !inText.has(v.event.id));
        if (off.length)
          order2.append(
            hint("\u5C1A\u672A\u5165\u7A3F"),
            ...off.map((v) => btn("T" + v.at + " \xB7 " + v.name, () => inspect2(v, false, true)))
          );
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
              filter = search2.value = b.filter;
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
      const primary = scene2 ? el("div", "cols dwMapGrid", scene2.root, el("div", "dwInspector", scene2.tray, side2)) : el("div", "cols", sheet, side2);
      content.replaceChildren(primary, ...scene2 ? [sheet] : [], el("div", "cols", relations, state));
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
    const page = (event, text3) => ({ id: event, event, version: "1", text: text3, reveals: [event] });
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
    return pages.map(({ chapter, text: text3 }, i) => {
      const title2 = chapter || "\u6B63\u6587";
      const same = i > 0 && title2 === (pages[i - 1].chapter || "\u6B63\u6587");
      return (same ? "" : "## " + title2 + "\n\n") + text3;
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
    const remove = (key3, i) => btn("\u79FB\u9664", () => {
      if (confirm("\u4ECE\u5F53\u524D\u8349\u7A3F\u79FB\u9664\uFF1F")) change((c) => c[key3].splice(i, 1));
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
      let edit8 = function(i = p.passages.length) {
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
      var edit7 = edit8;
      return stack(
        row(
          btn("\u65B0\u5199\u4E00\u6BB5", () => edit8(), "primary"),
          ...p.passages[index] ? [btn("\u7F16\u8F91", () => edit8(index)), move(index, -1), move(index, 1), remove("passages", index)] : []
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
      }, action4 = function(i = p.actions.length) {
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
      var recollection = recollection2, action3 = action4;
      return el(
        "div",
        "cols",
        panel(
          bar(
            title("\u4E8B\u4EF6"),
            btn("\u6DFB\u52A0\u4E8B\u4EF6", () => action4(), "primary")
          ),
          ...p.actions.map(
            (v, i) => el(
              "div",
              "item",
              line(
                (v.fragment?.title ?? v.id) + " \xB7 T" + v.at,
                btn("\u7F16\u8F91", () => action4(i)),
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
      }, gate3 = function(d) {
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
              trust: gate3(d),
              cost: Number(d.cost)
            };
          })
        );
      }, goal2 = function(i = p.goals.length) {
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
              trust: gate3(d),
              withdraw: d.withdraw.trim() ? { via: d.withdraw, believes: pairs(d.when) } : void 0,
              trigger: d.via.trim() ? { via: d.via, believes: pairs(d.report) } : void 0,
              at: Number(d.at),
              until: Number(d.until)
            };
          })
        );
      };
      var trustFields = trustFields2, gate2 = gate3, rule2 = rule3, goal = goal2;
      return el(
        "div",
        "cols",
        panel(
          bar(
            title("\u957F\u671F\u76EE\u6807"),
            btn("\u6DFB\u52A0\u76EE\u6807", () => goal2())
          ),
          hint("\u4EBA\u7269\u53EA\u51ED\u6536\u5230\u7684\u6D88\u606F\u505A\u8BA1\u5212\u3002\u8BF7\u5728\u4E8B\u4EF6\u4E2D\u6307\u5B9A\u901A\u77E5\u5BF9\u8C61\uFF0C\u518D\u63A8\u8FDB\u65F6\u95F4\u3002"),
          ...p.goals.map(
            (g, i) => el(
              "div",
              "item",
              line(
                g.actor + " \xB7 " + g.id,
                btn("\u7F16\u8F91", () => goal2(i)),
                btn(g.paused ? "\u6062\u590D" : "\u6682\u505C", () => change((c) => c.goals[i].paused = !g.paused)),
                remove("goals", i)
              ),
              details("\u4E0B\u4E00\u6B65", goalProgress(p, s.events, g, p.horizon))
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
      let edit8 = function(i = p.promises.length) {
        const r = p.promises[i], fields5 = { question: ["\u8BFB\u8005\u95EE\u9898", r?.question] };
        const choices = p.passages.map((v, j) => [v.id, String(j + 1) + "\u3000" + v.text.slice(0, 28)]);
        const points = r ? r.evidence : [null];
        const anchors2 = [
          ["seed", "\u94FA\u57AB", r?.seed],
          ...points.map((v, j) => ["point" + j, "\u8BC1\u636E " + (j + 1), v]),
          ["payoff", "\u5151\u73B0", r?.payoff]
        ];
        for (const [k, label4, a] of anchors2) {
          fields5[k] = [label4 + "\u6BB5\u843D", a?.passage ?? "", [["", "\u672A\u6307\u5B9A"], ...choices]];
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
      var edit7 = edit8;
      return panel(
        bar(
          title("\u4F0F\u7B14\u4E0E\u5151\u73B0"),
          btn("\u6DFB\u52A0\u4F0F\u7B14", () => edit8())
        ),
        ...p.promises.map(
          (v, i) => el(
            "div",
            "item",
            line(
              v.question,
              pill(s.review.promises[i]?.state ?? "\u5F85\u590D\u6838"),
              btn("\u590D\u6838", () => edit8(i)),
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
  var list3 = [];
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
  var read5 = async (request) => (await api({ op: "read", request })).project;
  var refresh = async () => {
    list3 = await api({ op: "list" });
  };
  var latest = (key3) => list3.find((e) => e.book === key3 && e.status === "accepted");
  function cache() {
    const key3 = "world-draft-" + book;
    if (localStorage.getItem(key3) !== stored) throw Error("\u53E6\u4E00\u7A97\u53E3\u4FEE\u6539\u4E86\u8349\u7A3F\uFF0C\u8BF7\u5BFC\u51FA\u5DE5\u7A0B\u540E\u91CD\u65B0\u8F7D\u5165");
    const next = dirty ? JSON.stringify({ project, base }) : null;
    if (next) localStorage.setItem(key3, next);
    else localStorage.removeItem(key3);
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
  async function open(key3, revision) {
    if (unsaved) throw Error("\u8BF7\u5148\u5BFC\u51FA\u5DE5\u7A0B\u5E76\u89E3\u51B3\u8349\u7A3F\u4FDD\u5B58\u95EE\u9898");
    const head = latest(key3);
    const entry = revision ?? head ?? list3.find((e) => e.book === key3);
    const data = localStorage.getItem("world-draft-" + key3);
    const saved = !revision && data ? JSON.parse(data) : null;
    const next = saved?.project ?? (entry && await read5(entry.request));
    if (!next) return;
    const baseline = head ? await read5(head.request) : void 0;
    if (book !== key3) {
      rememberPosition();
      position = { ...cursor(), ...JSON.parse(sessionStorage.getItem("write-" + key3) ?? "{}") };
      view = {};
    }
    stored = data;
    inspecting = !!revision || !saved && entry?.status !== "accepted";
    book = key3;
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
      ({ name: name6, mode }) => {
        const p = blank(name6);
        if (mode === "harbor") {
          const s = livingHarbor(), w = edition(s, true);
          Object.assign(p, s, { world: name6, horizon: 8, passages: w.passages, promises: w.promises });
        }
        if (mode === "stage") Object.assign(p, theatre(), { world: name6, horizon: 6 });
        create(p);
      },
      "\u5F00\u59CB\u521B\u4F5C"
    );
  }
  function download(filename, text3) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text3], { type: "text/plain;charset=utf-8" }));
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
      async ({ label: label4 }) => {
        const result2 = await api({ op: "propose", project, book, base, label: label4, request });
        dirty = false;
        cache();
        await refresh();
        await open(book, result2);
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
    for (const key3 of Object.keys(project)) {
      const now = project[key3], old = original?.[key3];
      if (JSON.stringify(now) !== JSON.stringify(old))
        review.append(details("\u5DF2\u53D8\u66F4 \xB7 " + key3, { \u539F\u7248: old, \u65B0\u7248: now }));
    }
    const items = list3.filter((e) => e.book === book).map(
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
                list3.find((e) => e.request === current?.request)
              );
              return;
            }
            const head2 = latest(book);
            original = head2 ? await read5(head2.request) : void 0;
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
    for (const entry of list3) if (!books.has(entry.book)) books.set(entry.book, entry.world);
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
    const pending = list3.filter((e) => e.book === book && e.status === "pending").length;
    const tabs = ["\u4E16\u754C\u56FE\u8C31", "\u4E16\u754C\u8BBE\u5B9A", "\u884C\u52A8\u4E0E\u76EE\u6807", "\u4F0F\u7B14", "\u7D20\u6750"];
    const change = (fn) => {
      const copy = structuredClone(project);
      fn(copy);
      draft(copy);
    };
    const note2 = el(
      "span",
      "save",
      unsaved ? "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u5BFC\u51FA\u5DE5\u7A0B" : dirty ? "\u5DF2\u5B58\u672C\u673A" : current?.status === "pending" ? "\u5F85\u5BA1" : inspecting ? "\u53EA\u8BFB" : "\u6B63\u53F2"
    );
    note2.setAttribute("role", "status");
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
        original = latestVersion ? await read5(latestVersion.request) : void 0;
      } else if (inspecting) {
        await open(book);
        if (inspecting) return;
      }
      tab = t;
      draw();
    };
    const area = (name6, t, active2) => btn(name6, () => go(t), active2 ? "active" : "");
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
        row(hint(project.branch + " \xB7 \u57FA\u7EBF v" + base), note2),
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
              note2.textContent = "\u5DF2\u5B58\u672C\u673A";
            } catch (e) {
              unsaved = true;
              note2.textContent = "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u5BFC\u51FA\u5DE5\u7A0B";
              notify(e);
            }
          },
          draw,
          (i) => editors(tab, project, sim, change, download, i),
          (key3, time4) => {
            view = { time: time4, key: key3 };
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
    const key3 = localStorage.getItem("last-world");
    if (key3 && (list3.some((e) => e.book === key3) || localStorage.getItem("world-draft-" + key3))) await open(key3);
    else if (list3.length) await open(list3[0].book);
    else draw();
  }
  init().catch(notify);
})();
