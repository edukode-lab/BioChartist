'use strict';

var d3Format = require('d3-format');
var d3Array = require('d3-array');
var d3TimeFormat = require('d3-time-format');
var d3Color = require('d3-color');
var d3ScaleChromatic = require('d3-scale-chromatic');
var d3Scale = require('d3-scale');
var d3Interpolate = require('d3-interpolate');
var d3Legend = require('d3-svg-legend');
var d3 = require('d3');
var d3Selection = require('d3-selection');
var d3Quadtree = require('d3-quadtree');

function _interopNamespaceDefault(e) {
  var n = Object.create(null);
  if (e) {
    Object.keys(e).forEach(function (k) {
      if (k !== 'default') {
        var d = Object.getOwnPropertyDescriptor(e, k);
        Object.defineProperty(n, k, d.get ? d : {
          enumerable: true,
          get: function () { return e[k]; }
        });
      }
    });
  }
  n.default = e;
  return Object.freeze(n);
}

var d3Color__namespace = /*#__PURE__*/_interopNamespaceDefault(d3Color);
var d3ScaleChromatic__namespace = /*#__PURE__*/_interopNamespaceDefault(d3ScaleChromatic);
var d3Legend__namespace = /*#__PURE__*/_interopNamespaceDefault(d3Legend);

function _construct(t, e, r) {
  if (_isNativeReflectConstruct()) return Reflect.construct.apply(null, arguments);
  var o = [null];
  o.push.apply(o, e);
  var p = new (t.bind.apply(t, o))();
  return r && _setPrototypeOf(p, r.prototype), p;
}
function _extends() {
  return _extends = Object.assign ? Object.assign.bind() : function (n) {
    for (var e = 1; e < arguments.length; e++) {
      var t = arguments[e];
      for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
    }
    return n;
  }, _extends.apply(null, arguments);
}
function _getPrototypeOf(t) {
  return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) {
    return t.__proto__ || Object.getPrototypeOf(t);
  }, _getPrototypeOf(t);
}
function _inheritsLoose(t, o) {
  t.prototype = Object.create(o.prototype), t.prototype.constructor = t, _setPrototypeOf(t, o);
}
function _isNativeFunction(t) {
  try {
    return -1 !== Function.toString.call(t).indexOf("[native code]");
  } catch (n) {
    return "function" == typeof t;
  }
}
function _isNativeReflectConstruct() {
  try {
    var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {}));
  } catch (t) {}
  return (_isNativeReflectConstruct = function () {
    return !!t;
  })();
}
function _setPrototypeOf(t, e) {
  return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) {
    return t.__proto__ = e, t;
  }, _setPrototypeOf(t, e);
}
function _wrapNativeSuper(t) {
  var r = "function" == typeof Map ? new Map() : void 0;
  return _wrapNativeSuper = function (t) {
    if (null === t || !_isNativeFunction(t)) return t;
    if ("function" != typeof t) throw new TypeError("Super expression must either be null or a function");
    if (void 0 !== r) {
      if (r.has(t)) return r.get(t);
      r.set(t, Wrapper);
    }
    function Wrapper() {
      return _construct(t, arguments, _getPrototypeOf(this).constructor);
    }
    return Wrapper.prototype = Object.create(t.prototype, {
      constructor: {
        value: Wrapper,
        enumerable: false,
        writable: true,
        configurable: true
      }
    }), _setPrototypeOf(Wrapper, t);
  }, _wrapNativeSuper(t);
}

var commonjsGlobal = typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : typeof self !== 'undefined' ? self : {};

function getDefaultExportFromCjs (x) {
	return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, 'default') ? x['default'] : x;
}

/** Detect free variable `global` from Node.js. */

var _freeGlobal;
var hasRequired_freeGlobal;

function require_freeGlobal () {
	if (hasRequired_freeGlobal) return _freeGlobal;
	hasRequired_freeGlobal = 1;
	var freeGlobal = typeof commonjsGlobal == 'object' && commonjsGlobal && commonjsGlobal.Object === Object && commonjsGlobal;

	_freeGlobal = freeGlobal;
	return _freeGlobal;
}

var _root;
var hasRequired_root;

function require_root () {
	if (hasRequired_root) return _root;
	hasRequired_root = 1;
	var freeGlobal = require_freeGlobal();

	/** Detect free variable `self`. */
	var freeSelf = typeof self == 'object' && self && self.Object === Object && self;

	/** Used as a reference to the global object. */
	var root = freeGlobal || freeSelf || Function('return this')();

	_root = root;
	return _root;
}

var _Symbol;
var hasRequired_Symbol;

function require_Symbol () {
	if (hasRequired_Symbol) return _Symbol;
	hasRequired_Symbol = 1;
	var root = require_root();

	/** Built-in value references. */
	var Symbol = root.Symbol;

	_Symbol = Symbol;
	return _Symbol;
}

var _getRawTag;
var hasRequired_getRawTag;

function require_getRawTag () {
	if (hasRequired_getRawTag) return _getRawTag;
	hasRequired_getRawTag = 1;
	var Symbol = require_Symbol();

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * Used to resolve the
	 * [`toStringTag`](http://ecma-international.org/ecma-262/7.0/#sec-object.prototype.tostring)
	 * of values.
	 */
	var nativeObjectToString = objectProto.toString;

	/** Built-in value references. */
	var symToStringTag = Symbol ? Symbol.toStringTag : undefined;

	/**
	 * A specialized version of `baseGetTag` which ignores `Symbol.toStringTag` values.
	 *
	 * @private
	 * @param {*} value The value to query.
	 * @returns {string} Returns the raw `toStringTag`.
	 */
	function getRawTag(value) {
	  var isOwn = hasOwnProperty.call(value, symToStringTag),
	      tag = value[symToStringTag];

	  try {
	    value[symToStringTag] = undefined;
	    var unmasked = true;
	  } catch (e) {}

	  var result = nativeObjectToString.call(value);
	  if (unmasked) {
	    if (isOwn) {
	      value[symToStringTag] = tag;
	    } else {
	      delete value[symToStringTag];
	    }
	  }
	  return result;
	}

	_getRawTag = getRawTag;
	return _getRawTag;
}

/** Used for built-in method references. */

var _objectToString;
var hasRequired_objectToString;

function require_objectToString () {
	if (hasRequired_objectToString) return _objectToString;
	hasRequired_objectToString = 1;
	var objectProto = Object.prototype;

	/**
	 * Used to resolve the
	 * [`toStringTag`](http://ecma-international.org/ecma-262/7.0/#sec-object.prototype.tostring)
	 * of values.
	 */
	var nativeObjectToString = objectProto.toString;

	/**
	 * Converts `value` to a string using `Object.prototype.toString`.
	 *
	 * @private
	 * @param {*} value The value to convert.
	 * @returns {string} Returns the converted string.
	 */
	function objectToString(value) {
	  return nativeObjectToString.call(value);
	}

	_objectToString = objectToString;
	return _objectToString;
}

var _baseGetTag;
var hasRequired_baseGetTag;

function require_baseGetTag () {
	if (hasRequired_baseGetTag) return _baseGetTag;
	hasRequired_baseGetTag = 1;
	var Symbol = require_Symbol(),
	    getRawTag = require_getRawTag(),
	    objectToString = require_objectToString();

	/** `Object#toString` result references. */
	var nullTag = '[object Null]',
	    undefinedTag = '[object Undefined]';

	/** Built-in value references. */
	var symToStringTag = Symbol ? Symbol.toStringTag : undefined;

	/**
	 * The base implementation of `getTag` without fallbacks for buggy environments.
	 *
	 * @private
	 * @param {*} value The value to query.
	 * @returns {string} Returns the `toStringTag`.
	 */
	function baseGetTag(value) {
	  if (value == null) {
	    return value === undefined ? undefinedTag : nullTag;
	  }
	  return (symToStringTag && symToStringTag in Object(value))
	    ? getRawTag(value)
	    : objectToString(value);
	}

	_baseGetTag = baseGetTag;
	return _baseGetTag;
}

/**
 * Creates a unary function that invokes `func` with its argument transformed.
 *
 * @private
 * @param {Function} func The function to wrap.
 * @param {Function} transform The argument transform.
 * @returns {Function} Returns the new function.
 */

var _overArg;
var hasRequired_overArg;

function require_overArg () {
	if (hasRequired_overArg) return _overArg;
	hasRequired_overArg = 1;
	function overArg(func, transform) {
	  return function(arg) {
	    return func(transform(arg));
	  };
	}

	_overArg = overArg;
	return _overArg;
}

var _getPrototype;
var hasRequired_getPrototype;

function require_getPrototype () {
	if (hasRequired_getPrototype) return _getPrototype;
	hasRequired_getPrototype = 1;
	var overArg = require_overArg();

	/** Built-in value references. */
	var getPrototype = overArg(Object.getPrototypeOf, Object);

	_getPrototype = getPrototype;
	return _getPrototype;
}

/**
 * Checks if `value` is object-like. A value is object-like if it's not `null`
 * and has a `typeof` result of "object".
 *
 * @static
 * @memberOf _
 * @since 4.0.0
 * @category Lang
 * @param {*} value The value to check.
 * @returns {boolean} Returns `true` if `value` is object-like, else `false`.
 * @example
 *
 * _.isObjectLike({});
 * // => true
 *
 * _.isObjectLike([1, 2, 3]);
 * // => true
 *
 * _.isObjectLike(_.noop);
 * // => false
 *
 * _.isObjectLike(null);
 * // => false
 */

var isObjectLike_1;
var hasRequiredIsObjectLike;

function requireIsObjectLike () {
	if (hasRequiredIsObjectLike) return isObjectLike_1;
	hasRequiredIsObjectLike = 1;
	function isObjectLike(value) {
	  return value != null && typeof value == 'object';
	}

	isObjectLike_1 = isObjectLike;
	return isObjectLike_1;
}

var isPlainObject_1;
var hasRequiredIsPlainObject;

function requireIsPlainObject () {
	if (hasRequiredIsPlainObject) return isPlainObject_1;
	hasRequiredIsPlainObject = 1;
	var baseGetTag = require_baseGetTag(),
	    getPrototype = require_getPrototype(),
	    isObjectLike = requireIsObjectLike();

	/** `Object#toString` result references. */
	var objectTag = '[object Object]';

	/** Used for built-in method references. */
	var funcProto = Function.prototype,
	    objectProto = Object.prototype;

	/** Used to resolve the decompiled source of functions. */
	var funcToString = funcProto.toString;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/** Used to infer the `Object` constructor. */
	var objectCtorString = funcToString.call(Object);

	/**
	 * Checks if `value` is a plain object, that is, an object created by the
	 * `Object` constructor or one with a `[[Prototype]]` of `null`.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.8.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a plain object, else `false`.
	 * @example
	 *
	 * function Foo() {
	 *   this.a = 1;
	 * }
	 *
	 * _.isPlainObject(new Foo);
	 * // => false
	 *
	 * _.isPlainObject([1, 2, 3]);
	 * // => false
	 *
	 * _.isPlainObject({ 'x': 0, 'y': 0 });
	 * // => true
	 *
	 * _.isPlainObject(Object.create(null));
	 * // => true
	 */
	function isPlainObject(value) {
	  if (!isObjectLike(value) || baseGetTag(value) != objectTag) {
	    return false;
	  }
	  var proto = getPrototype(value);
	  if (proto === null) {
	    return true;
	  }
	  var Ctor = hasOwnProperty.call(proto, 'constructor') && proto.constructor;
	  return typeof Ctor == 'function' && Ctor instanceof Ctor &&
	    funcToString.call(Ctor) == objectCtorString;
	}

	isPlainObject_1 = isPlainObject;
	return isPlainObject_1;
}

var isPlainObjectExports = requireIsPlainObject();
var isPlainObject = /*@__PURE__*/getDefaultExportFromCjs(isPlainObjectExports);

/**
 * Checks if `value` is classified as an `Array` object.
 *
 * @static
 * @memberOf _
 * @since 0.1.0
 * @category Lang
 * @param {*} value The value to check.
 * @returns {boolean} Returns `true` if `value` is an array, else `false`.
 * @example
 *
 * _.isArray([1, 2, 3]);
 * // => true
 *
 * _.isArray(document.body.children);
 * // => false
 *
 * _.isArray('abc');
 * // => false
 *
 * _.isArray(_.noop);
 * // => false
 */

var isArray_1;
var hasRequiredIsArray;

function requireIsArray () {
	if (hasRequiredIsArray) return isArray_1;
	hasRequiredIsArray = 1;
	var isArray = Array.isArray;

	isArray_1 = isArray;
	return isArray_1;
}

var isString_1;
var hasRequiredIsString;

function requireIsString () {
	if (hasRequiredIsString) return isString_1;
	hasRequiredIsString = 1;
	var baseGetTag = require_baseGetTag(),
	    isArray = requireIsArray(),
	    isObjectLike = requireIsObjectLike();

	/** `Object#toString` result references. */
	var stringTag = '[object String]';

	/**
	 * Checks if `value` is classified as a `String` primitive or object.
	 *
	 * @static
	 * @since 0.1.0
	 * @memberOf _
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a string, else `false`.
	 * @example
	 *
	 * _.isString('abc');
	 * // => true
	 *
	 * _.isString(1);
	 * // => false
	 */
	function isString(value) {
	  return typeof value == 'string' ||
	    (!isArray(value) && isObjectLike(value) && baseGetTag(value) == stringTag);
	}

	isString_1 = isString;
	return isString_1;
}

var isStringExports = requireIsString();
var isString = /*@__PURE__*/getDefaultExportFromCjs(isStringExports);

var isNumber_1;
var hasRequiredIsNumber;

function requireIsNumber () {
	if (hasRequiredIsNumber) return isNumber_1;
	hasRequiredIsNumber = 1;
	var baseGetTag = require_baseGetTag(),
	    isObjectLike = requireIsObjectLike();

	/** `Object#toString` result references. */
	var numberTag = '[object Number]';

	/**
	 * Checks if `value` is classified as a `Number` primitive or object.
	 *
	 * **Note:** To exclude `Infinity`, `-Infinity`, and `NaN`, which are
	 * classified as numbers, use the `_.isFinite` method.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a number, else `false`.
	 * @example
	 *
	 * _.isNumber(3);
	 * // => true
	 *
	 * _.isNumber(Number.MIN_VALUE);
	 * // => true
	 *
	 * _.isNumber(Infinity);
	 * // => true
	 *
	 * _.isNumber('3');
	 * // => false
	 */
	function isNumber(value) {
	  return typeof value == 'number' ||
	    (isObjectLike(value) && baseGetTag(value) == numberTag);
	}

	isNumber_1 = isNumber;
	return isNumber_1;
}

var isNumberExports = requireIsNumber();
var isNumber = /*@__PURE__*/getDefaultExportFromCjs(isNumberExports);

var isSymbol_1;
var hasRequiredIsSymbol;

function requireIsSymbol () {
	if (hasRequiredIsSymbol) return isSymbol_1;
	hasRequiredIsSymbol = 1;
	var baseGetTag = require_baseGetTag(),
	    isObjectLike = requireIsObjectLike();

	/** `Object#toString` result references. */
	var symbolTag = '[object Symbol]';

	/**
	 * Checks if `value` is classified as a `Symbol` primitive or object.
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a symbol, else `false`.
	 * @example
	 *
	 * _.isSymbol(Symbol.iterator);
	 * // => true
	 *
	 * _.isSymbol('abc');
	 * // => false
	 */
	function isSymbol(value) {
	  return typeof value == 'symbol' ||
	    (isObjectLike(value) && baseGetTag(value) == symbolTag);
	}

	isSymbol_1 = isSymbol;
	return isSymbol_1;
}

var _isKey;
var hasRequired_isKey;

function require_isKey () {
	if (hasRequired_isKey) return _isKey;
	hasRequired_isKey = 1;
	var isArray = requireIsArray(),
	    isSymbol = requireIsSymbol();

	/** Used to match property names within property paths. */
	var reIsDeepProp = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/,
	    reIsPlainProp = /^\w*$/;

	/**
	 * Checks if `value` is a property name and not a property path.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @param {Object} [object] The object to query keys on.
	 * @returns {boolean} Returns `true` if `value` is a property name, else `false`.
	 */
	function isKey(value, object) {
	  if (isArray(value)) {
	    return false;
	  }
	  var type = typeof value;
	  if (type == 'number' || type == 'symbol' || type == 'boolean' ||
	      value == null || isSymbol(value)) {
	    return true;
	  }
	  return reIsPlainProp.test(value) || !reIsDeepProp.test(value) ||
	    (object != null && value in Object(object));
	}

	_isKey = isKey;
	return _isKey;
}

/**
 * Checks if `value` is the
 * [language type](http://www.ecma-international.org/ecma-262/7.0/#sec-ecmascript-language-types)
 * of `Object`. (e.g. arrays, functions, objects, regexes, `new Number(0)`, and `new String('')`)
 *
 * @static
 * @memberOf _
 * @since 0.1.0
 * @category Lang
 * @param {*} value The value to check.
 * @returns {boolean} Returns `true` if `value` is an object, else `false`.
 * @example
 *
 * _.isObject({});
 * // => true
 *
 * _.isObject([1, 2, 3]);
 * // => true
 *
 * _.isObject(_.noop);
 * // => true
 *
 * _.isObject(null);
 * // => false
 */

var isObject_1;
var hasRequiredIsObject;

function requireIsObject () {
	if (hasRequiredIsObject) return isObject_1;
	hasRequiredIsObject = 1;
	function isObject(value) {
	  var type = typeof value;
	  return value != null && (type == 'object' || type == 'function');
	}

	isObject_1 = isObject;
	return isObject_1;
}

var isFunction_1;
var hasRequiredIsFunction;

function requireIsFunction () {
	if (hasRequiredIsFunction) return isFunction_1;
	hasRequiredIsFunction = 1;
	var baseGetTag = require_baseGetTag(),
	    isObject = requireIsObject();

	/** `Object#toString` result references. */
	var asyncTag = '[object AsyncFunction]',
	    funcTag = '[object Function]',
	    genTag = '[object GeneratorFunction]',
	    proxyTag = '[object Proxy]';

	/**
	 * Checks if `value` is classified as a `Function` object.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a function, else `false`.
	 * @example
	 *
	 * _.isFunction(_);
	 * // => true
	 *
	 * _.isFunction(/abc/);
	 * // => false
	 */
	function isFunction(value) {
	  if (!isObject(value)) {
	    return false;
	  }
	  // The use of `Object#toString` avoids issues with the `typeof` operator
	  // in Safari 9 which returns 'object' for typed arrays and other constructors.
	  var tag = baseGetTag(value);
	  return tag == funcTag || tag == genTag || tag == asyncTag || tag == proxyTag;
	}

	isFunction_1 = isFunction;
	return isFunction_1;
}

var _coreJsData;
var hasRequired_coreJsData;

function require_coreJsData () {
	if (hasRequired_coreJsData) return _coreJsData;
	hasRequired_coreJsData = 1;
	var root = require_root();

	/** Used to detect overreaching core-js shims. */
	var coreJsData = root['__core-js_shared__'];

	_coreJsData = coreJsData;
	return _coreJsData;
}

var _isMasked;
var hasRequired_isMasked;

function require_isMasked () {
	if (hasRequired_isMasked) return _isMasked;
	hasRequired_isMasked = 1;
	var coreJsData = require_coreJsData();

	/** Used to detect methods masquerading as native. */
	var maskSrcKey = (function() {
	  var uid = /[^.]+$/.exec(coreJsData && coreJsData.keys && coreJsData.keys.IE_PROTO || '');
	  return uid ? ('Symbol(src)_1.' + uid) : '';
	}());

	/**
	 * Checks if `func` has its source masked.
	 *
	 * @private
	 * @param {Function} func The function to check.
	 * @returns {boolean} Returns `true` if `func` is masked, else `false`.
	 */
	function isMasked(func) {
	  return !!maskSrcKey && (maskSrcKey in func);
	}

	_isMasked = isMasked;
	return _isMasked;
}

/** Used for built-in method references. */

var _toSource;
var hasRequired_toSource;

function require_toSource () {
	if (hasRequired_toSource) return _toSource;
	hasRequired_toSource = 1;
	var funcProto = Function.prototype;

	/** Used to resolve the decompiled source of functions. */
	var funcToString = funcProto.toString;

	/**
	 * Converts `func` to its source code.
	 *
	 * @private
	 * @param {Function} func The function to convert.
	 * @returns {string} Returns the source code.
	 */
	function toSource(func) {
	  if (func != null) {
	    try {
	      return funcToString.call(func);
	    } catch (e) {}
	    try {
	      return (func + '');
	    } catch (e) {}
	  }
	  return '';
	}

	_toSource = toSource;
	return _toSource;
}

var _baseIsNative;
var hasRequired_baseIsNative;

function require_baseIsNative () {
	if (hasRequired_baseIsNative) return _baseIsNative;
	hasRequired_baseIsNative = 1;
	var isFunction = requireIsFunction(),
	    isMasked = require_isMasked(),
	    isObject = requireIsObject(),
	    toSource = require_toSource();

	/**
	 * Used to match `RegExp`
	 * [syntax characters](http://ecma-international.org/ecma-262/7.0/#sec-patterns).
	 */
	var reRegExpChar = /[\\^$.*+?()[\]{}|]/g;

	/** Used to detect host constructors (Safari). */
	var reIsHostCtor = /^\[object .+?Constructor\]$/;

	/** Used for built-in method references. */
	var funcProto = Function.prototype,
	    objectProto = Object.prototype;

	/** Used to resolve the decompiled source of functions. */
	var funcToString = funcProto.toString;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/** Used to detect if a method is native. */
	var reIsNative = RegExp('^' +
	  funcToString.call(hasOwnProperty).replace(reRegExpChar, '\\$&')
	  .replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, '$1.*?') + '$'
	);

	/**
	 * The base implementation of `_.isNative` without bad shim checks.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a native function,
	 *  else `false`.
	 */
	function baseIsNative(value) {
	  if (!isObject(value) || isMasked(value)) {
	    return false;
	  }
	  var pattern = isFunction(value) ? reIsNative : reIsHostCtor;
	  return pattern.test(toSource(value));
	}

	_baseIsNative = baseIsNative;
	return _baseIsNative;
}

/**
 * Gets the value at `key` of `object`.
 *
 * @private
 * @param {Object} [object] The object to query.
 * @param {string} key The key of the property to get.
 * @returns {*} Returns the property value.
 */

var _getValue;
var hasRequired_getValue;

function require_getValue () {
	if (hasRequired_getValue) return _getValue;
	hasRequired_getValue = 1;
	function getValue(object, key) {
	  return object == null ? undefined : object[key];
	}

	_getValue = getValue;
	return _getValue;
}

var _getNative;
var hasRequired_getNative;

function require_getNative () {
	if (hasRequired_getNative) return _getNative;
	hasRequired_getNative = 1;
	var baseIsNative = require_baseIsNative(),
	    getValue = require_getValue();

	/**
	 * Gets the native function at `key` of `object`.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @param {string} key The key of the method to get.
	 * @returns {*} Returns the function if it's native, else `undefined`.
	 */
	function getNative(object, key) {
	  var value = getValue(object, key);
	  return baseIsNative(value) ? value : undefined;
	}

	_getNative = getNative;
	return _getNative;
}

var _nativeCreate;
var hasRequired_nativeCreate;

function require_nativeCreate () {
	if (hasRequired_nativeCreate) return _nativeCreate;
	hasRequired_nativeCreate = 1;
	var getNative = require_getNative();

	/* Built-in method references that are verified to be native. */
	var nativeCreate = getNative(Object, 'create');

	_nativeCreate = nativeCreate;
	return _nativeCreate;
}

var _hashClear;
var hasRequired_hashClear;

function require_hashClear () {
	if (hasRequired_hashClear) return _hashClear;
	hasRequired_hashClear = 1;
	var nativeCreate = require_nativeCreate();

	/**
	 * Removes all key-value entries from the hash.
	 *
	 * @private
	 * @name clear
	 * @memberOf Hash
	 */
	function hashClear() {
	  this.__data__ = nativeCreate ? nativeCreate(null) : {};
	  this.size = 0;
	}

	_hashClear = hashClear;
	return _hashClear;
}

/**
 * Removes `key` and its value from the hash.
 *
 * @private
 * @name delete
 * @memberOf Hash
 * @param {Object} hash The hash to modify.
 * @param {string} key The key of the value to remove.
 * @returns {boolean} Returns `true` if the entry was removed, else `false`.
 */

var _hashDelete;
var hasRequired_hashDelete;

function require_hashDelete () {
	if (hasRequired_hashDelete) return _hashDelete;
	hasRequired_hashDelete = 1;
	function hashDelete(key) {
	  var result = this.has(key) && delete this.__data__[key];
	  this.size -= result ? 1 : 0;
	  return result;
	}

	_hashDelete = hashDelete;
	return _hashDelete;
}

var _hashGet;
var hasRequired_hashGet;

function require_hashGet () {
	if (hasRequired_hashGet) return _hashGet;
	hasRequired_hashGet = 1;
	var nativeCreate = require_nativeCreate();

	/** Used to stand-in for `undefined` hash values. */
	var HASH_UNDEFINED = '__lodash_hash_undefined__';

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * Gets the hash value for `key`.
	 *
	 * @private
	 * @name get
	 * @memberOf Hash
	 * @param {string} key The key of the value to get.
	 * @returns {*} Returns the entry value.
	 */
	function hashGet(key) {
	  var data = this.__data__;
	  if (nativeCreate) {
	    var result = data[key];
	    return result === HASH_UNDEFINED ? undefined : result;
	  }
	  return hasOwnProperty.call(data, key) ? data[key] : undefined;
	}

	_hashGet = hashGet;
	return _hashGet;
}

var _hashHas;
var hasRequired_hashHas;

function require_hashHas () {
	if (hasRequired_hashHas) return _hashHas;
	hasRequired_hashHas = 1;
	var nativeCreate = require_nativeCreate();

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * Checks if a hash value for `key` exists.
	 *
	 * @private
	 * @name has
	 * @memberOf Hash
	 * @param {string} key The key of the entry to check.
	 * @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	 */
	function hashHas(key) {
	  var data = this.__data__;
	  return nativeCreate ? (data[key] !== undefined) : hasOwnProperty.call(data, key);
	}

	_hashHas = hashHas;
	return _hashHas;
}

var _hashSet;
var hasRequired_hashSet;

function require_hashSet () {
	if (hasRequired_hashSet) return _hashSet;
	hasRequired_hashSet = 1;
	var nativeCreate = require_nativeCreate();

	/** Used to stand-in for `undefined` hash values. */
	var HASH_UNDEFINED = '__lodash_hash_undefined__';

	/**
	 * Sets the hash `key` to `value`.
	 *
	 * @private
	 * @name set
	 * @memberOf Hash
	 * @param {string} key The key of the value to set.
	 * @param {*} value The value to set.
	 * @returns {Object} Returns the hash instance.
	 */
	function hashSet(key, value) {
	  var data = this.__data__;
	  this.size += this.has(key) ? 0 : 1;
	  data[key] = (nativeCreate && value === undefined) ? HASH_UNDEFINED : value;
	  return this;
	}

	_hashSet = hashSet;
	return _hashSet;
}

var _Hash;
var hasRequired_Hash;

function require_Hash () {
	if (hasRequired_Hash) return _Hash;
	hasRequired_Hash = 1;
	var hashClear = require_hashClear(),
	    hashDelete = require_hashDelete(),
	    hashGet = require_hashGet(),
	    hashHas = require_hashHas(),
	    hashSet = require_hashSet();

	/**
	 * Creates a hash object.
	 *
	 * @private
	 * @constructor
	 * @param {Array} [entries] The key-value pairs to cache.
	 */
	function Hash(entries) {
	  var index = -1,
	      length = entries == null ? 0 : entries.length;

	  this.clear();
	  while (++index < length) {
	    var entry = entries[index];
	    this.set(entry[0], entry[1]);
	  }
	}

	// Add methods to `Hash`.
	Hash.prototype.clear = hashClear;
	Hash.prototype['delete'] = hashDelete;
	Hash.prototype.get = hashGet;
	Hash.prototype.has = hashHas;
	Hash.prototype.set = hashSet;

	_Hash = Hash;
	return _Hash;
}

/**
 * Removes all key-value entries from the list cache.
 *
 * @private
 * @name clear
 * @memberOf ListCache
 */

var _listCacheClear;
var hasRequired_listCacheClear;

function require_listCacheClear () {
	if (hasRequired_listCacheClear) return _listCacheClear;
	hasRequired_listCacheClear = 1;
	function listCacheClear() {
	  this.__data__ = [];
	  this.size = 0;
	}

	_listCacheClear = listCacheClear;
	return _listCacheClear;
}

/**
 * Performs a
 * [`SameValueZero`](http://ecma-international.org/ecma-262/7.0/#sec-samevaluezero)
 * comparison between two values to determine if they are equivalent.
 *
 * @static
 * @memberOf _
 * @since 4.0.0
 * @category Lang
 * @param {*} value The value to compare.
 * @param {*} other The other value to compare.
 * @returns {boolean} Returns `true` if the values are equivalent, else `false`.
 * @example
 *
 * var object = { 'a': 1 };
 * var other = { 'a': 1 };
 *
 * _.eq(object, object);
 * // => true
 *
 * _.eq(object, other);
 * // => false
 *
 * _.eq('a', 'a');
 * // => true
 *
 * _.eq('a', Object('a'));
 * // => false
 *
 * _.eq(NaN, NaN);
 * // => true
 */

var eq_1;
var hasRequiredEq;

function requireEq () {
	if (hasRequiredEq) return eq_1;
	hasRequiredEq = 1;
	function eq(value, other) {
	  return value === other || (value !== value && other !== other);
	}

	eq_1 = eq;
	return eq_1;
}

var _assocIndexOf;
var hasRequired_assocIndexOf;

function require_assocIndexOf () {
	if (hasRequired_assocIndexOf) return _assocIndexOf;
	hasRequired_assocIndexOf = 1;
	var eq = requireEq();

	/**
	 * Gets the index at which the `key` is found in `array` of key-value pairs.
	 *
	 * @private
	 * @param {Array} array The array to inspect.
	 * @param {*} key The key to search for.
	 * @returns {number} Returns the index of the matched value, else `-1`.
	 */
	function assocIndexOf(array, key) {
	  var length = array.length;
	  while (length--) {
	    if (eq(array[length][0], key)) {
	      return length;
	    }
	  }
	  return -1;
	}

	_assocIndexOf = assocIndexOf;
	return _assocIndexOf;
}

var _listCacheDelete;
var hasRequired_listCacheDelete;

function require_listCacheDelete () {
	if (hasRequired_listCacheDelete) return _listCacheDelete;
	hasRequired_listCacheDelete = 1;
	var assocIndexOf = require_assocIndexOf();

	/** Used for built-in method references. */
	var arrayProto = Array.prototype;

	/** Built-in value references. */
	var splice = arrayProto.splice;

	/**
	 * Removes `key` and its value from the list cache.
	 *
	 * @private
	 * @name delete
	 * @memberOf ListCache
	 * @param {string} key The key of the value to remove.
	 * @returns {boolean} Returns `true` if the entry was removed, else `false`.
	 */
	function listCacheDelete(key) {
	  var data = this.__data__,
	      index = assocIndexOf(data, key);

	  if (index < 0) {
	    return false;
	  }
	  var lastIndex = data.length - 1;
	  if (index == lastIndex) {
	    data.pop();
	  } else {
	    splice.call(data, index, 1);
	  }
	  --this.size;
	  return true;
	}

	_listCacheDelete = listCacheDelete;
	return _listCacheDelete;
}

var _listCacheGet;
var hasRequired_listCacheGet;

function require_listCacheGet () {
	if (hasRequired_listCacheGet) return _listCacheGet;
	hasRequired_listCacheGet = 1;
	var assocIndexOf = require_assocIndexOf();

	/**
	 * Gets the list cache value for `key`.
	 *
	 * @private
	 * @name get
	 * @memberOf ListCache
	 * @param {string} key The key of the value to get.
	 * @returns {*} Returns the entry value.
	 */
	function listCacheGet(key) {
	  var data = this.__data__,
	      index = assocIndexOf(data, key);

	  return index < 0 ? undefined : data[index][1];
	}

	_listCacheGet = listCacheGet;
	return _listCacheGet;
}

var _listCacheHas;
var hasRequired_listCacheHas;

function require_listCacheHas () {
	if (hasRequired_listCacheHas) return _listCacheHas;
	hasRequired_listCacheHas = 1;
	var assocIndexOf = require_assocIndexOf();

	/**
	 * Checks if a list cache value for `key` exists.
	 *
	 * @private
	 * @name has
	 * @memberOf ListCache
	 * @param {string} key The key of the entry to check.
	 * @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	 */
	function listCacheHas(key) {
	  return assocIndexOf(this.__data__, key) > -1;
	}

	_listCacheHas = listCacheHas;
	return _listCacheHas;
}

var _listCacheSet;
var hasRequired_listCacheSet;

function require_listCacheSet () {
	if (hasRequired_listCacheSet) return _listCacheSet;
	hasRequired_listCacheSet = 1;
	var assocIndexOf = require_assocIndexOf();

	/**
	 * Sets the list cache `key` to `value`.
	 *
	 * @private
	 * @name set
	 * @memberOf ListCache
	 * @param {string} key The key of the value to set.
	 * @param {*} value The value to set.
	 * @returns {Object} Returns the list cache instance.
	 */
	function listCacheSet(key, value) {
	  var data = this.__data__,
	      index = assocIndexOf(data, key);

	  if (index < 0) {
	    ++this.size;
	    data.push([key, value]);
	  } else {
	    data[index][1] = value;
	  }
	  return this;
	}

	_listCacheSet = listCacheSet;
	return _listCacheSet;
}

var _ListCache;
var hasRequired_ListCache;

function require_ListCache () {
	if (hasRequired_ListCache) return _ListCache;
	hasRequired_ListCache = 1;
	var listCacheClear = require_listCacheClear(),
	    listCacheDelete = require_listCacheDelete(),
	    listCacheGet = require_listCacheGet(),
	    listCacheHas = require_listCacheHas(),
	    listCacheSet = require_listCacheSet();

	/**
	 * Creates an list cache object.
	 *
	 * @private
	 * @constructor
	 * @param {Array} [entries] The key-value pairs to cache.
	 */
	function ListCache(entries) {
	  var index = -1,
	      length = entries == null ? 0 : entries.length;

	  this.clear();
	  while (++index < length) {
	    var entry = entries[index];
	    this.set(entry[0], entry[1]);
	  }
	}

	// Add methods to `ListCache`.
	ListCache.prototype.clear = listCacheClear;
	ListCache.prototype['delete'] = listCacheDelete;
	ListCache.prototype.get = listCacheGet;
	ListCache.prototype.has = listCacheHas;
	ListCache.prototype.set = listCacheSet;

	_ListCache = ListCache;
	return _ListCache;
}

var _Map;
var hasRequired_Map;

function require_Map () {
	if (hasRequired_Map) return _Map;
	hasRequired_Map = 1;
	var getNative = require_getNative(),
	    root = require_root();

	/* Built-in method references that are verified to be native. */
	var Map = getNative(root, 'Map');

	_Map = Map;
	return _Map;
}

var _mapCacheClear;
var hasRequired_mapCacheClear;

function require_mapCacheClear () {
	if (hasRequired_mapCacheClear) return _mapCacheClear;
	hasRequired_mapCacheClear = 1;
	var Hash = require_Hash(),
	    ListCache = require_ListCache(),
	    Map = require_Map();

	/**
	 * Removes all key-value entries from the map.
	 *
	 * @private
	 * @name clear
	 * @memberOf MapCache
	 */
	function mapCacheClear() {
	  this.size = 0;
	  this.__data__ = {
	    'hash': new Hash,
	    'map': new (Map || ListCache),
	    'string': new Hash
	  };
	}

	_mapCacheClear = mapCacheClear;
	return _mapCacheClear;
}

/**
 * Checks if `value` is suitable for use as unique object key.
 *
 * @private
 * @param {*} value The value to check.
 * @returns {boolean} Returns `true` if `value` is suitable, else `false`.
 */

var _isKeyable;
var hasRequired_isKeyable;

function require_isKeyable () {
	if (hasRequired_isKeyable) return _isKeyable;
	hasRequired_isKeyable = 1;
	function isKeyable(value) {
	  var type = typeof value;
	  return (type == 'string' || type == 'number' || type == 'symbol' || type == 'boolean')
	    ? (value !== '__proto__')
	    : (value === null);
	}

	_isKeyable = isKeyable;
	return _isKeyable;
}

var _getMapData;
var hasRequired_getMapData;

function require_getMapData () {
	if (hasRequired_getMapData) return _getMapData;
	hasRequired_getMapData = 1;
	var isKeyable = require_isKeyable();

	/**
	 * Gets the data for `map`.
	 *
	 * @private
	 * @param {Object} map The map to query.
	 * @param {string} key The reference key.
	 * @returns {*} Returns the map data.
	 */
	function getMapData(map, key) {
	  var data = map.__data__;
	  return isKeyable(key)
	    ? data[typeof key == 'string' ? 'string' : 'hash']
	    : data.map;
	}

	_getMapData = getMapData;
	return _getMapData;
}

var _mapCacheDelete;
var hasRequired_mapCacheDelete;

function require_mapCacheDelete () {
	if (hasRequired_mapCacheDelete) return _mapCacheDelete;
	hasRequired_mapCacheDelete = 1;
	var getMapData = require_getMapData();

	/**
	 * Removes `key` and its value from the map.
	 *
	 * @private
	 * @name delete
	 * @memberOf MapCache
	 * @param {string} key The key of the value to remove.
	 * @returns {boolean} Returns `true` if the entry was removed, else `false`.
	 */
	function mapCacheDelete(key) {
	  var result = getMapData(this, key)['delete'](key);
	  this.size -= result ? 1 : 0;
	  return result;
	}

	_mapCacheDelete = mapCacheDelete;
	return _mapCacheDelete;
}

var _mapCacheGet;
var hasRequired_mapCacheGet;

function require_mapCacheGet () {
	if (hasRequired_mapCacheGet) return _mapCacheGet;
	hasRequired_mapCacheGet = 1;
	var getMapData = require_getMapData();

	/**
	 * Gets the map value for `key`.
	 *
	 * @private
	 * @name get
	 * @memberOf MapCache
	 * @param {string} key The key of the value to get.
	 * @returns {*} Returns the entry value.
	 */
	function mapCacheGet(key) {
	  return getMapData(this, key).get(key);
	}

	_mapCacheGet = mapCacheGet;
	return _mapCacheGet;
}

var _mapCacheHas;
var hasRequired_mapCacheHas;

function require_mapCacheHas () {
	if (hasRequired_mapCacheHas) return _mapCacheHas;
	hasRequired_mapCacheHas = 1;
	var getMapData = require_getMapData();

	/**
	 * Checks if a map value for `key` exists.
	 *
	 * @private
	 * @name has
	 * @memberOf MapCache
	 * @param {string} key The key of the entry to check.
	 * @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	 */
	function mapCacheHas(key) {
	  return getMapData(this, key).has(key);
	}

	_mapCacheHas = mapCacheHas;
	return _mapCacheHas;
}

var _mapCacheSet;
var hasRequired_mapCacheSet;

function require_mapCacheSet () {
	if (hasRequired_mapCacheSet) return _mapCacheSet;
	hasRequired_mapCacheSet = 1;
	var getMapData = require_getMapData();

	/**
	 * Sets the map `key` to `value`.
	 *
	 * @private
	 * @name set
	 * @memberOf MapCache
	 * @param {string} key The key of the value to set.
	 * @param {*} value The value to set.
	 * @returns {Object} Returns the map cache instance.
	 */
	function mapCacheSet(key, value) {
	  var data = getMapData(this, key),
	      size = data.size;

	  data.set(key, value);
	  this.size += data.size == size ? 0 : 1;
	  return this;
	}

	_mapCacheSet = mapCacheSet;
	return _mapCacheSet;
}

var _MapCache;
var hasRequired_MapCache;

function require_MapCache () {
	if (hasRequired_MapCache) return _MapCache;
	hasRequired_MapCache = 1;
	var mapCacheClear = require_mapCacheClear(),
	    mapCacheDelete = require_mapCacheDelete(),
	    mapCacheGet = require_mapCacheGet(),
	    mapCacheHas = require_mapCacheHas(),
	    mapCacheSet = require_mapCacheSet();

	/**
	 * Creates a map cache object to store key-value pairs.
	 *
	 * @private
	 * @constructor
	 * @param {Array} [entries] The key-value pairs to cache.
	 */
	function MapCache(entries) {
	  var index = -1,
	      length = entries == null ? 0 : entries.length;

	  this.clear();
	  while (++index < length) {
	    var entry = entries[index];
	    this.set(entry[0], entry[1]);
	  }
	}

	// Add methods to `MapCache`.
	MapCache.prototype.clear = mapCacheClear;
	MapCache.prototype['delete'] = mapCacheDelete;
	MapCache.prototype.get = mapCacheGet;
	MapCache.prototype.has = mapCacheHas;
	MapCache.prototype.set = mapCacheSet;

	_MapCache = MapCache;
	return _MapCache;
}

var memoize_1;
var hasRequiredMemoize;

function requireMemoize () {
	if (hasRequiredMemoize) return memoize_1;
	hasRequiredMemoize = 1;
	var MapCache = require_MapCache();

	/** Error message constants. */
	var FUNC_ERROR_TEXT = 'Expected a function';

	/**
	 * Creates a function that memoizes the result of `func`. If `resolver` is
	 * provided, it determines the cache key for storing the result based on the
	 * arguments provided to the memoized function. By default, the first argument
	 * provided to the memoized function is used as the map cache key. The `func`
	 * is invoked with the `this` binding of the memoized function.
	 *
	 * **Note:** The cache is exposed as the `cache` property on the memoized
	 * function. Its creation may be customized by replacing the `_.memoize.Cache`
	 * constructor with one whose instances implement the
	 * [`Map`](http://ecma-international.org/ecma-262/7.0/#sec-properties-of-the-map-prototype-object)
	 * method interface of `clear`, `delete`, `get`, `has`, and `set`.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Function
	 * @param {Function} func The function to have its output memoized.
	 * @param {Function} [resolver] The function to resolve the cache key.
	 * @returns {Function} Returns the new memoized function.
	 * @example
	 *
	 * var object = { 'a': 1, 'b': 2 };
	 * var other = { 'c': 3, 'd': 4 };
	 *
	 * var values = _.memoize(_.values);
	 * values(object);
	 * // => [1, 2]
	 *
	 * values(other);
	 * // => [3, 4]
	 *
	 * object.a = 2;
	 * values(object);
	 * // => [1, 2]
	 *
	 * // Modify the result cache.
	 * values.cache.set(object, ['a', 'b']);
	 * values(object);
	 * // => ['a', 'b']
	 *
	 * // Replace `_.memoize.Cache`.
	 * _.memoize.Cache = WeakMap;
	 */
	function memoize(func, resolver) {
	  if (typeof func != 'function' || (resolver != null && typeof resolver != 'function')) {
	    throw new TypeError(FUNC_ERROR_TEXT);
	  }
	  var memoized = function() {
	    var args = arguments,
	        key = resolver ? resolver.apply(this, args) : args[0],
	        cache = memoized.cache;

	    if (cache.has(key)) {
	      return cache.get(key);
	    }
	    var result = func.apply(this, args);
	    memoized.cache = cache.set(key, result) || cache;
	    return result;
	  };
	  memoized.cache = new (memoize.Cache || MapCache);
	  return memoized;
	}

	// Expose `MapCache`.
	memoize.Cache = MapCache;

	memoize_1 = memoize;
	return memoize_1;
}

var _memoizeCapped;
var hasRequired_memoizeCapped;

function require_memoizeCapped () {
	if (hasRequired_memoizeCapped) return _memoizeCapped;
	hasRequired_memoizeCapped = 1;
	var memoize = requireMemoize();

	/** Used as the maximum memoize cache size. */
	var MAX_MEMOIZE_SIZE = 500;

	/**
	 * A specialized version of `_.memoize` which clears the memoized function's
	 * cache when it exceeds `MAX_MEMOIZE_SIZE`.
	 *
	 * @private
	 * @param {Function} func The function to have its output memoized.
	 * @returns {Function} Returns the new memoized function.
	 */
	function memoizeCapped(func) {
	  var result = memoize(func, function(key) {
	    if (cache.size === MAX_MEMOIZE_SIZE) {
	      cache.clear();
	    }
	    return key;
	  });

	  var cache = result.cache;
	  return result;
	}

	_memoizeCapped = memoizeCapped;
	return _memoizeCapped;
}

var _stringToPath;
var hasRequired_stringToPath;

function require_stringToPath () {
	if (hasRequired_stringToPath) return _stringToPath;
	hasRequired_stringToPath = 1;
	var memoizeCapped = require_memoizeCapped();

	/** Used to match property names within property paths. */
	var rePropName = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g;

	/** Used to match backslashes in property paths. */
	var reEscapeChar = /\\(\\)?/g;

	/**
	 * Converts `string` to a property path array.
	 *
	 * @private
	 * @param {string} string The string to convert.
	 * @returns {Array} Returns the property path array.
	 */
	var stringToPath = memoizeCapped(function(string) {
	  var result = [];
	  if (string.charCodeAt(0) === 46 /* . */) {
	    result.push('');
	  }
	  string.replace(rePropName, function(match, number, quote, subString) {
	    result.push(quote ? subString.replace(reEscapeChar, '$1') : (number || match));
	  });
	  return result;
	});

	_stringToPath = stringToPath;
	return _stringToPath;
}

/**
 * A specialized version of `_.map` for arrays without support for iteratee
 * shorthands.
 *
 * @private
 * @param {Array} [array] The array to iterate over.
 * @param {Function} iteratee The function invoked per iteration.
 * @returns {Array} Returns the new mapped array.
 */

var _arrayMap;
var hasRequired_arrayMap;

function require_arrayMap () {
	if (hasRequired_arrayMap) return _arrayMap;
	hasRequired_arrayMap = 1;
	function arrayMap(array, iteratee) {
	  var index = -1,
	      length = array == null ? 0 : array.length,
	      result = Array(length);

	  while (++index < length) {
	    result[index] = iteratee(array[index], index, array);
	  }
	  return result;
	}

	_arrayMap = arrayMap;
	return _arrayMap;
}

var _baseToString;
var hasRequired_baseToString;

function require_baseToString () {
	if (hasRequired_baseToString) return _baseToString;
	hasRequired_baseToString = 1;
	var Symbol = require_Symbol(),
	    arrayMap = require_arrayMap(),
	    isArray = requireIsArray(),
	    isSymbol = requireIsSymbol();

	/** Used to convert symbols to primitives and strings. */
	var symbolProto = Symbol ? Symbol.prototype : undefined,
	    symbolToString = symbolProto ? symbolProto.toString : undefined;

	/**
	 * The base implementation of `_.toString` which doesn't convert nullish
	 * values to empty strings.
	 *
	 * @private
	 * @param {*} value The value to process.
	 * @returns {string} Returns the string.
	 */
	function baseToString(value) {
	  // Exit early for strings to avoid a performance hit in some environments.
	  if (typeof value == 'string') {
	    return value;
	  }
	  if (isArray(value)) {
	    // Recursively convert values (susceptible to call stack limits).
	    return arrayMap(value, baseToString) + '';
	  }
	  if (isSymbol(value)) {
	    return symbolToString ? symbolToString.call(value) : '';
	  }
	  var result = (value + '');
	  return (result == '0' && (1 / value) == -Infinity) ? '-0' : result;
	}

	_baseToString = baseToString;
	return _baseToString;
}

var toString_1;
var hasRequiredToString;

function requireToString () {
	if (hasRequiredToString) return toString_1;
	hasRequiredToString = 1;
	var baseToString = require_baseToString();

	/**
	 * Converts `value` to a string. An empty string is returned for `null`
	 * and `undefined` values. The sign of `-0` is preserved.
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Lang
	 * @param {*} value The value to convert.
	 * @returns {string} Returns the converted string.
	 * @example
	 *
	 * _.toString(null);
	 * // => ''
	 *
	 * _.toString(-0);
	 * // => '-0'
	 *
	 * _.toString([1, 2, 3]);
	 * // => '1,2,3'
	 */
	function toString(value) {
	  return value == null ? '' : baseToString(value);
	}

	toString_1 = toString;
	return toString_1;
}

var _castPath;
var hasRequired_castPath;

function require_castPath () {
	if (hasRequired_castPath) return _castPath;
	hasRequired_castPath = 1;
	var isArray = requireIsArray(),
	    isKey = require_isKey(),
	    stringToPath = require_stringToPath(),
	    toString = requireToString();

	/**
	 * Casts `value` to a path array if it's not one.
	 *
	 * @private
	 * @param {*} value The value to inspect.
	 * @param {Object} [object] The object to query keys on.
	 * @returns {Array} Returns the cast property path array.
	 */
	function castPath(value, object) {
	  if (isArray(value)) {
	    return value;
	  }
	  return isKey(value, object) ? [value] : stringToPath(toString(value));
	}

	_castPath = castPath;
	return _castPath;
}

var _toKey;
var hasRequired_toKey;

function require_toKey () {
	if (hasRequired_toKey) return _toKey;
	hasRequired_toKey = 1;
	var isSymbol = requireIsSymbol();

	/**
	 * Converts `value` to a string key if it's not a string or symbol.
	 *
	 * @private
	 * @param {*} value The value to inspect.
	 * @returns {string|symbol} Returns the key.
	 */
	function toKey(value) {
	  if (typeof value == 'string' || isSymbol(value)) {
	    return value;
	  }
	  var result = (value + '');
	  return (result == '0' && (1 / value) == -Infinity) ? '-0' : result;
	}

	_toKey = toKey;
	return _toKey;
}

var _baseGet;
var hasRequired_baseGet;

function require_baseGet () {
	if (hasRequired_baseGet) return _baseGet;
	hasRequired_baseGet = 1;
	var castPath = require_castPath(),
	    toKey = require_toKey();

	/**
	 * The base implementation of `_.get` without support for default values.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @param {Array|string} path The path of the property to get.
	 * @returns {*} Returns the resolved value.
	 */
	function baseGet(object, path) {
	  path = castPath(path, object);

	  var index = 0,
	      length = path.length;

	  while (object != null && index < length) {
	    object = object[toKey(path[index++])];
	  }
	  return (index && index == length) ? object : undefined;
	}

	_baseGet = baseGet;
	return _baseGet;
}

var get_1;
var hasRequiredGet;

function requireGet () {
	if (hasRequiredGet) return get_1;
	hasRequiredGet = 1;
	var baseGet = require_baseGet();

	/**
	 * Gets the value at `path` of `object`. If the resolved value is
	 * `undefined`, the `defaultValue` is returned in its place.
	 *
	 * @static
	 * @memberOf _
	 * @since 3.7.0
	 * @category Object
	 * @param {Object} object The object to query.
	 * @param {Array|string} path The path of the property to get.
	 * @param {*} [defaultValue] The value returned for `undefined` resolved values.
	 * @returns {*} Returns the resolved value.
	 * @example
	 *
	 * var object = { 'a': [{ 'b': { 'c': 3 } }] };
	 *
	 * _.get(object, 'a[0].b.c');
	 * // => 3
	 *
	 * _.get(object, ['a', '0', 'b', 'c']);
	 * // => 3
	 *
	 * _.get(object, 'a.b.c', 'default');
	 * // => 'default'
	 */
	function get(object, path, defaultValue) {
	  var result = object == null ? undefined : baseGet(object, path);
	  return result === undefined ? defaultValue : result;
	}

	get_1 = get;
	return get_1;
}

var getExports = requireGet();
var get = /*@__PURE__*/getDefaultExportFromCjs(getExports);

var RawGraphsError = /*#__PURE__*/function (_Error) {
  function RawGraphsError(message) {
    var _this;
    _this = _Error.call(this, message) || this;
    _this.name = "RawGraphsError";
    _this.message = message;
    return _this;
  }
  _inheritsLoose(RawGraphsError, _Error);
  return RawGraphsError;
}(/*#__PURE__*/_wrapNativeSuper(Error));
var ValidationError = /*#__PURE__*/function (_Error2) {
  function ValidationError(errors) {
    var _this2;
    _this2 = _Error2.call(this, "validation error") || this;
    _this2.name = "ValidationError";
    _this2.message = Object.values(errors).join("\n");
    _this2.errors = errors;
    return _this2;
  }
  _inheritsLoose(ValidationError, _Error2);
  return ValidationError;
}(/*#__PURE__*/_wrapNativeSuper(Error));
function getType(dataType) {
  if (isPlainObject(dataType)) {
    return getType(dataType.type);
  }
  if (isString(dataType)) {
    switch (dataType.toLowerCase()) {
      case "string":
        return String;
      case "number":
        return Number;
      case "boolean":
        return Boolean;
      case "date":
        return Date;
      default:
        return String;
    }
  }
  return dataType;
}
function getTypeName(dataType) {
  var type = getType(dataType);
  return type && type.name ? type.name.toLowerCase() : undefined;
}
var NumberParser = /*#__PURE__*/function () {
  function NumberParser(_ref, useLocale) {
    var locale = _ref.locale,
      decimal = _ref.decimal,
      group = _ref.group,
      numerals = _ref.numerals;
    if (useLocale === void 0) {
      useLocale = false;
    }
    var parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
    var defaultGroup = "";
    var defaultDecimal = ".";
    this.numerals = numerals || Array.from(new Intl.NumberFormat(locale, {
      useGrouping: false
    }).format(9876543210)).reverse();
    this.group = group || (useLocale ? parts.find(function (d) {
      return d.type === "group";
    }).value : defaultGroup);
    this.decimal = decimal || (useLocale ? parts.find(function (d) {
      return d.type === "decimal";
    }).value : defaultDecimal);
    var index = new Map(this.numerals.map(function (d, i) {
      return [d, i];
    }));

    //#todo: infer from locale in NumberParser
    var groupingChars = 3;
    this._groupRegexp = new RegExp("[" + this.group + "}](\\d{" + groupingChars + "})", "g");
    this._decimalRegexp = new RegExp("[" + this.decimal + "]");
    this._numeralRegexp = new RegExp("[" + this.numerals.join("") + "]", "g");
    this._index = function (d) {
      return index.get(d);
    };
    this.formatter = d3Format.formatLocale({
      decimal: this.decimal,
      grouping: [groupingChars],
      thousands: this.group,
      numerals: this.numerals
    }).format(",");
  }
  var _proto2 = NumberParser.prototype;
  _proto2.parse = function parse(string) {
    if (isNumber(string)) {
      return string;
    }
    var trimmedString = string.trim ? string.trim() : string.toString().trim();
    var parsed = trimmedString.replace(this._groupRegexp, function (match, captured) {
      return captured;
    }).replace(this._decimalRegexp, ".").replace(this._numeralRegexp, this._index);
    var out = parsed ? +parsed : NaN;
    return out;
  };
  _proto2.format = function format(n) {
    return this.formatter(n);
  };
  return NumberParser;
}();

// https://gist.github.com/ahtcx/0cd94e62691f539160b32ecda18af3d6
function mergeStyles(target, source) {
  // Iterate through `source` properties and if an `Object` set property to merge of `target` and `source` properties
  for (var _i = 0, _Object$keys = Object.keys(source); _i < _Object$keys.length; _i++) {
    var key = _Object$keys[_i];
    if (source[key] instanceof Object) Object.assign(source[key], mergeStyles(target[key], source[key]));
  }

  // Join `target` and modified `source`
  Object.assign(target || {}, source);
  return target;
}

/**
 * The base implementation of `_.sum` and `_.sumBy` without support for
 * iteratee shorthands.
 *
 * @private
 * @param {Array} array The array to iterate over.
 * @param {Function} iteratee The function invoked per iteration.
 * @returns {number} Returns the sum.
 */

var _baseSum;
var hasRequired_baseSum;

function require_baseSum () {
	if (hasRequired_baseSum) return _baseSum;
	hasRequired_baseSum = 1;
	function baseSum(array, iteratee) {
	  var result,
	      index = -1,
	      length = array.length;

	  while (++index < length) {
	    var current = iteratee(array[index]);
	    if (current !== undefined) {
	      result = result === undefined ? current : (result + current);
	    }
	  }
	  return result;
	}

	_baseSum = baseSum;
	return _baseSum;
}

var _baseMean;
var hasRequired_baseMean;

function require_baseMean () {
	if (hasRequired_baseMean) return _baseMean;
	hasRequired_baseMean = 1;
	var baseSum = require_baseSum();

	/** Used as references for various `Number` constants. */
	var NAN = 0 / 0;

	/**
	 * The base implementation of `_.mean` and `_.meanBy` without support for
	 * iteratee shorthands.
	 *
	 * @private
	 * @param {Array} array The array to iterate over.
	 * @param {Function} iteratee The function invoked per iteration.
	 * @returns {number} Returns the mean.
	 */
	function baseMean(array, iteratee) {
	  var length = array == null ? 0 : array.length;
	  return length ? (baseSum(array, iteratee) / length) : NAN;
	}

	_baseMean = baseMean;
	return _baseMean;
}

/**
 * This method returns the first argument it receives.
 *
 * @static
 * @since 0.1.0
 * @memberOf _
 * @category Util
 * @param {*} value Any value.
 * @returns {*} Returns `value`.
 * @example
 *
 * var object = { 'a': 1 };
 *
 * console.log(_.identity(object) === object);
 * // => true
 */

var identity_1;
var hasRequiredIdentity;

function requireIdentity () {
	if (hasRequiredIdentity) return identity_1;
	hasRequiredIdentity = 1;
	function identity(value) {
	  return value;
	}

	identity_1 = identity;
	return identity_1;
}

var mean_1;
var hasRequiredMean;

function requireMean () {
	if (hasRequiredMean) return mean_1;
	hasRequiredMean = 1;
	var baseMean = require_baseMean(),
	    identity = requireIdentity();

	/**
	 * Computes the mean of the values in `array`.
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Math
	 * @param {Array} array The array to iterate over.
	 * @returns {number} Returns the mean.
	 * @example
	 *
	 * _.mean([4, 2, 8, 6]);
	 * // => 5
	 */
	function mean(array) {
	  return baseMean(array, identity);
	}

	mean_1 = mean;
	return mean_1;
}

var meanExports = requireMean();
var mean = /*@__PURE__*/getDefaultExportFromCjs(meanExports);

var _baseExtremum;
var hasRequired_baseExtremum;

function require_baseExtremum () {
	if (hasRequired_baseExtremum) return _baseExtremum;
	hasRequired_baseExtremum = 1;
	var isSymbol = requireIsSymbol();

	/**
	 * The base implementation of methods like `_.max` and `_.min` which accepts a
	 * `comparator` to determine the extremum value.
	 *
	 * @private
	 * @param {Array} array The array to iterate over.
	 * @param {Function} iteratee The iteratee invoked per iteration.
	 * @param {Function} comparator The comparator used to compare values.
	 * @returns {*} Returns the extremum value.
	 */
	function baseExtremum(array, iteratee, comparator) {
	  var index = -1,
	      length = array.length;

	  while (++index < length) {
	    var value = array[index],
	        current = iteratee(value);

	    if (current != null && (computed === undefined
	          ? (current === current && !isSymbol(current))
	          : comparator(current, computed)
	        )) {
	      var computed = current,
	          result = value;
	    }
	  }
	  return result;
	}

	_baseExtremum = baseExtremum;
	return _baseExtremum;
}

/**
 * The base implementation of `_.gt` which doesn't coerce arguments.
 *
 * @private
 * @param {*} value The value to compare.
 * @param {*} other The other value to compare.
 * @returns {boolean} Returns `true` if `value` is greater than `other`,
 *  else `false`.
 */

var _baseGt;
var hasRequired_baseGt;

function require_baseGt () {
	if (hasRequired_baseGt) return _baseGt;
	hasRequired_baseGt = 1;
	function baseGt(value, other) {
	  return value > other;
	}

	_baseGt = baseGt;
	return _baseGt;
}

var max_1;
var hasRequiredMax;

function requireMax () {
	if (hasRequiredMax) return max_1;
	hasRequiredMax = 1;
	var baseExtremum = require_baseExtremum(),
	    baseGt = require_baseGt(),
	    identity = requireIdentity();

	/**
	 * Computes the maximum value of `array`. If `array` is empty or falsey,
	 * `undefined` is returned.
	 *
	 * @static
	 * @since 0.1.0
	 * @memberOf _
	 * @category Math
	 * @param {Array} array The array to iterate over.
	 * @returns {*} Returns the maximum value.
	 * @example
	 *
	 * _.max([4, 2, 8, 6]);
	 * // => 8
	 *
	 * _.max([]);
	 * // => undefined
	 */
	function max(array) {
	  return (array && array.length)
	    ? baseExtremum(array, identity, baseGt)
	    : undefined;
	}

	max_1 = max;
	return max_1;
}

var maxExports = requireMax();
var max = /*@__PURE__*/getDefaultExportFromCjs(maxExports);

/**
 * The base implementation of `_.lt` which doesn't coerce arguments.
 *
 * @private
 * @param {*} value The value to compare.
 * @param {*} other The other value to compare.
 * @returns {boolean} Returns `true` if `value` is less than `other`,
 *  else `false`.
 */

var _baseLt;
var hasRequired_baseLt;

function require_baseLt () {
	if (hasRequired_baseLt) return _baseLt;
	hasRequired_baseLt = 1;
	function baseLt(value, other) {
	  return value < other;
	}

	_baseLt = baseLt;
	return _baseLt;
}

var min_1;
var hasRequiredMin;

function requireMin () {
	if (hasRequiredMin) return min_1;
	hasRequiredMin = 1;
	var baseExtremum = require_baseExtremum(),
	    baseLt = require_baseLt(),
	    identity = requireIdentity();

	/**
	 * Computes the minimum value of `array`. If `array` is empty or falsey,
	 * `undefined` is returned.
	 *
	 * @static
	 * @since 0.1.0
	 * @memberOf _
	 * @category Math
	 * @param {Array} array The array to iterate over.
	 * @returns {*} Returns the minimum value.
	 * @example
	 *
	 * _.min([4, 2, 8, 6]);
	 * // => 2
	 *
	 * _.min([]);
	 * // => undefined
	 */
	function min(array) {
	  return (array && array.length)
	    ? baseExtremum(array, identity, baseLt)
	    : undefined;
	}

	min_1 = min;
	return min_1;
}

var minExports = requireMin();
var min = /*@__PURE__*/getDefaultExportFromCjs(minExports);

var sum_1;
var hasRequiredSum;

function requireSum () {
	if (hasRequiredSum) return sum_1;
	hasRequiredSum = 1;
	var baseSum = require_baseSum(),
	    identity = requireIdentity();

	/**
	 * Computes the sum of the values in `array`.
	 *
	 * @static
	 * @memberOf _
	 * @since 3.4.0
	 * @category Math
	 * @param {Array} array The array to iterate over.
	 * @returns {number} Returns the sum.
	 * @example
	 *
	 * _.sum([4, 2, 8, 6]);
	 * // => 20
	 */
	function sum(array) {
	  return (array && array.length)
	    ? baseSum(array, identity)
	    : 0;
	}

	sum_1 = sum;
	return sum_1;
}

var sumExports = requireSum();
var sum = /*@__PURE__*/getDefaultExportFromCjs(sumExports);

var isFunctionExports = requireIsFunction();
var isFunction = /*@__PURE__*/getDefaultExportFromCjs(isFunctionExports);

/** Used to stand-in for `undefined` hash values. */

var _setCacheAdd;
var hasRequired_setCacheAdd;

function require_setCacheAdd () {
	if (hasRequired_setCacheAdd) return _setCacheAdd;
	hasRequired_setCacheAdd = 1;
	var HASH_UNDEFINED = '__lodash_hash_undefined__';

	/**
	 * Adds `value` to the array cache.
	 *
	 * @private
	 * @name add
	 * @memberOf SetCache
	 * @alias push
	 * @param {*} value The value to cache.
	 * @returns {Object} Returns the cache instance.
	 */
	function setCacheAdd(value) {
	  this.__data__.set(value, HASH_UNDEFINED);
	  return this;
	}

	_setCacheAdd = setCacheAdd;
	return _setCacheAdd;
}

/**
 * Checks if `value` is in the array cache.
 *
 * @private
 * @name has
 * @memberOf SetCache
 * @param {*} value The value to search for.
 * @returns {boolean} Returns `true` if `value` is found, else `false`.
 */

var _setCacheHas;
var hasRequired_setCacheHas;

function require_setCacheHas () {
	if (hasRequired_setCacheHas) return _setCacheHas;
	hasRequired_setCacheHas = 1;
	function setCacheHas(value) {
	  return this.__data__.has(value);
	}

	_setCacheHas = setCacheHas;
	return _setCacheHas;
}

var _SetCache;
var hasRequired_SetCache;

function require_SetCache () {
	if (hasRequired_SetCache) return _SetCache;
	hasRequired_SetCache = 1;
	var MapCache = require_MapCache(),
	    setCacheAdd = require_setCacheAdd(),
	    setCacheHas = require_setCacheHas();

	/**
	 *
	 * Creates an array cache object to store unique values.
	 *
	 * @private
	 * @constructor
	 * @param {Array} [values] The values to cache.
	 */
	function SetCache(values) {
	  var index = -1,
	      length = values == null ? 0 : values.length;

	  this.__data__ = new MapCache;
	  while (++index < length) {
	    this.add(values[index]);
	  }
	}

	// Add methods to `SetCache`.
	SetCache.prototype.add = SetCache.prototype.push = setCacheAdd;
	SetCache.prototype.has = setCacheHas;

	_SetCache = SetCache;
	return _SetCache;
}

/**
 * The base implementation of `_.findIndex` and `_.findLastIndex` without
 * support for iteratee shorthands.
 *
 * @private
 * @param {Array} array The array to inspect.
 * @param {Function} predicate The function invoked per iteration.
 * @param {number} fromIndex The index to search from.
 * @param {boolean} [fromRight] Specify iterating from right to left.
 * @returns {number} Returns the index of the matched value, else `-1`.
 */

var _baseFindIndex;
var hasRequired_baseFindIndex;

function require_baseFindIndex () {
	if (hasRequired_baseFindIndex) return _baseFindIndex;
	hasRequired_baseFindIndex = 1;
	function baseFindIndex(array, predicate, fromIndex, fromRight) {
	  var length = array.length,
	      index = fromIndex + (fromRight ? 1 : -1);

	  while ((fromRight ? index-- : ++index < length)) {
	    if (predicate(array[index], index, array)) {
	      return index;
	    }
	  }
	  return -1;
	}

	_baseFindIndex = baseFindIndex;
	return _baseFindIndex;
}

/**
 * The base implementation of `_.isNaN` without support for number objects.
 *
 * @private
 * @param {*} value The value to check.
 * @returns {boolean} Returns `true` if `value` is `NaN`, else `false`.
 */

var _baseIsNaN;
var hasRequired_baseIsNaN;

function require_baseIsNaN () {
	if (hasRequired_baseIsNaN) return _baseIsNaN;
	hasRequired_baseIsNaN = 1;
	function baseIsNaN(value) {
	  return value !== value;
	}

	_baseIsNaN = baseIsNaN;
	return _baseIsNaN;
}

/**
 * A specialized version of `_.indexOf` which performs strict equality
 * comparisons of values, i.e. `===`.
 *
 * @private
 * @param {Array} array The array to inspect.
 * @param {*} value The value to search for.
 * @param {number} fromIndex The index to search from.
 * @returns {number} Returns the index of the matched value, else `-1`.
 */

var _strictIndexOf;
var hasRequired_strictIndexOf;

function require_strictIndexOf () {
	if (hasRequired_strictIndexOf) return _strictIndexOf;
	hasRequired_strictIndexOf = 1;
	function strictIndexOf(array, value, fromIndex) {
	  var index = fromIndex - 1,
	      length = array.length;

	  while (++index < length) {
	    if (array[index] === value) {
	      return index;
	    }
	  }
	  return -1;
	}

	_strictIndexOf = strictIndexOf;
	return _strictIndexOf;
}

var _baseIndexOf;
var hasRequired_baseIndexOf;

function require_baseIndexOf () {
	if (hasRequired_baseIndexOf) return _baseIndexOf;
	hasRequired_baseIndexOf = 1;
	var baseFindIndex = require_baseFindIndex(),
	    baseIsNaN = require_baseIsNaN(),
	    strictIndexOf = require_strictIndexOf();

	/**
	 * The base implementation of `_.indexOf` without `fromIndex` bounds checks.
	 *
	 * @private
	 * @param {Array} array The array to inspect.
	 * @param {*} value The value to search for.
	 * @param {number} fromIndex The index to search from.
	 * @returns {number} Returns the index of the matched value, else `-1`.
	 */
	function baseIndexOf(array, value, fromIndex) {
	  return value === value
	    ? strictIndexOf(array, value, fromIndex)
	    : baseFindIndex(array, baseIsNaN, fromIndex);
	}

	_baseIndexOf = baseIndexOf;
	return _baseIndexOf;
}

var _arrayIncludes;
var hasRequired_arrayIncludes;

function require_arrayIncludes () {
	if (hasRequired_arrayIncludes) return _arrayIncludes;
	hasRequired_arrayIncludes = 1;
	var baseIndexOf = require_baseIndexOf();

	/**
	 * A specialized version of `_.includes` for arrays without support for
	 * specifying an index to search from.
	 *
	 * @private
	 * @param {Array} [array] The array to inspect.
	 * @param {*} target The value to search for.
	 * @returns {boolean} Returns `true` if `target` is found, else `false`.
	 */
	function arrayIncludes(array, value) {
	  var length = array == null ? 0 : array.length;
	  return !!length && baseIndexOf(array, value, 0) > -1;
	}

	_arrayIncludes = arrayIncludes;
	return _arrayIncludes;
}

/**
 * This function is like `arrayIncludes` except that it accepts a comparator.
 *
 * @private
 * @param {Array} [array] The array to inspect.
 * @param {*} target The value to search for.
 * @param {Function} comparator The comparator invoked per element.
 * @returns {boolean} Returns `true` if `target` is found, else `false`.
 */

var _arrayIncludesWith;
var hasRequired_arrayIncludesWith;

function require_arrayIncludesWith () {
	if (hasRequired_arrayIncludesWith) return _arrayIncludesWith;
	hasRequired_arrayIncludesWith = 1;
	function arrayIncludesWith(array, value, comparator) {
	  var index = -1,
	      length = array == null ? 0 : array.length;

	  while (++index < length) {
	    if (comparator(value, array[index])) {
	      return true;
	    }
	  }
	  return false;
	}

	_arrayIncludesWith = arrayIncludesWith;
	return _arrayIncludesWith;
}

/**
 * Checks if a `cache` value for `key` exists.
 *
 * @private
 * @param {Object} cache The cache to query.
 * @param {string} key The key of the entry to check.
 * @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
 */

var _cacheHas;
var hasRequired_cacheHas;

function require_cacheHas () {
	if (hasRequired_cacheHas) return _cacheHas;
	hasRequired_cacheHas = 1;
	function cacheHas(cache, key) {
	  return cache.has(key);
	}

	_cacheHas = cacheHas;
	return _cacheHas;
}

var _Set;
var hasRequired_Set;

function require_Set () {
	if (hasRequired_Set) return _Set;
	hasRequired_Set = 1;
	var getNative = require_getNative(),
	    root = require_root();

	/* Built-in method references that are verified to be native. */
	var Set = getNative(root, 'Set');

	_Set = Set;
	return _Set;
}

/**
 * This method returns `undefined`.
 *
 * @static
 * @memberOf _
 * @since 2.3.0
 * @category Util
 * @example
 *
 * _.times(2, _.noop);
 * // => [undefined, undefined]
 */

var noop_1;
var hasRequiredNoop;

function requireNoop () {
	if (hasRequiredNoop) return noop_1;
	hasRequiredNoop = 1;
	function noop() {
	  // No operation performed.
	}

	noop_1 = noop;
	return noop_1;
}

/**
 * Converts `set` to an array of its values.
 *
 * @private
 * @param {Object} set The set to convert.
 * @returns {Array} Returns the values.
 */

var _setToArray;
var hasRequired_setToArray;

function require_setToArray () {
	if (hasRequired_setToArray) return _setToArray;
	hasRequired_setToArray = 1;
	function setToArray(set) {
	  var index = -1,
	      result = Array(set.size);

	  set.forEach(function(value) {
	    result[++index] = value;
	  });
	  return result;
	}

	_setToArray = setToArray;
	return _setToArray;
}

var _createSet;
var hasRequired_createSet;

function require_createSet () {
	if (hasRequired_createSet) return _createSet;
	hasRequired_createSet = 1;
	var Set = require_Set(),
	    noop = requireNoop(),
	    setToArray = require_setToArray();

	/** Used as references for various `Number` constants. */
	var INFINITY = 1 / 0;

	/**
	 * Creates a set object of `values`.
	 *
	 * @private
	 * @param {Array} values The values to add to the set.
	 * @returns {Object} Returns the new set.
	 */
	var createSet = !(Set && (1 / setToArray(new Set([,-0]))[1]) == INFINITY) ? noop : function(values) {
	  return new Set(values);
	};

	_createSet = createSet;
	return _createSet;
}

var _baseUniq;
var hasRequired_baseUniq;

function require_baseUniq () {
	if (hasRequired_baseUniq) return _baseUniq;
	hasRequired_baseUniq = 1;
	var SetCache = require_SetCache(),
	    arrayIncludes = require_arrayIncludes(),
	    arrayIncludesWith = require_arrayIncludesWith(),
	    cacheHas = require_cacheHas(),
	    createSet = require_createSet(),
	    setToArray = require_setToArray();

	/** Used as the size to enable large array optimizations. */
	var LARGE_ARRAY_SIZE = 200;

	/**
	 * The base implementation of `_.uniqBy` without support for iteratee shorthands.
	 *
	 * @private
	 * @param {Array} array The array to inspect.
	 * @param {Function} [iteratee] The iteratee invoked per element.
	 * @param {Function} [comparator] The comparator invoked per element.
	 * @returns {Array} Returns the new duplicate free array.
	 */
	function baseUniq(array, iteratee, comparator) {
	  var index = -1,
	      includes = arrayIncludes,
	      length = array.length,
	      isCommon = true,
	      result = [],
	      seen = result;

	  if (comparator) {
	    isCommon = false;
	    includes = arrayIncludesWith;
	  }
	  else if (length >= LARGE_ARRAY_SIZE) {
	    var set = iteratee ? null : createSet(array);
	    if (set) {
	      return setToArray(set);
	    }
	    isCommon = false;
	    includes = cacheHas;
	    seen = new SetCache;
	  }
	  else {
	    seen = iteratee ? [] : result;
	  }
	  outer:
	  while (++index < length) {
	    var value = array[index],
	        computed = iteratee ? iteratee(value) : value;

	    value = (comparator || value !== 0) ? value : 0;
	    if (isCommon && computed === computed) {
	      var seenIndex = seen.length;
	      while (seenIndex--) {
	        if (seen[seenIndex] === computed) {
	          continue outer;
	        }
	      }
	      if (iteratee) {
	        seen.push(computed);
	      }
	      result.push(value);
	    }
	    else if (!includes(seen, computed, comparator)) {
	      if (seen !== result) {
	        seen.push(computed);
	      }
	      result.push(value);
	    }
	  }
	  return result;
	}

	_baseUniq = baseUniq;
	return _baseUniq;
}

var uniq_1;
var hasRequiredUniq;

function requireUniq () {
	if (hasRequiredUniq) return uniq_1;
	hasRequiredUniq = 1;
	var baseUniq = require_baseUniq();

	/**
	 * Creates a duplicate-free version of an array, using
	 * [`SameValueZero`](http://ecma-international.org/ecma-262/7.0/#sec-samevaluezero)
	 * for equality comparisons, in which only the first occurrence of each element
	 * is kept. The order of result values is determined by the order they occur
	 * in the array.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Array
	 * @param {Array} array The array to inspect.
	 * @returns {Array} Returns the new duplicate free array.
	 * @example
	 *
	 * _.uniq([2, 1, 2]);
	 * // => [2, 1]
	 */
	function uniq(array) {
	  return (array && array.length) ? baseUniq(array) : [];
	}

	uniq_1 = uniq;
	return uniq_1;
}

var uniqExports = requireUniq();
var uniq = /*@__PURE__*/getDefaultExportFromCjs(uniqExports);

/* Built-in method references for those with the same name as other `lodash` methods. */

var _baseRange;
var hasRequired_baseRange;

function require_baseRange () {
	if (hasRequired_baseRange) return _baseRange;
	hasRequired_baseRange = 1;
	var nativeCeil = Math.ceil,
	    nativeMax = Math.max;

	/**
	 * The base implementation of `_.range` and `_.rangeRight` which doesn't
	 * coerce arguments.
	 *
	 * @private
	 * @param {number} start The start of the range.
	 * @param {number} end The end of the range.
	 * @param {number} step The value to increment or decrement by.
	 * @param {boolean} [fromRight] Specify iterating from right to left.
	 * @returns {Array} Returns the range of numbers.
	 */
	function baseRange(start, end, step, fromRight) {
	  var index = -1,
	      length = nativeMax(nativeCeil((end - start) / (step || 1)), 0),
	      result = Array(length);

	  while (length--) {
	    result[fromRight ? length : ++index] = start;
	    start += step;
	  }
	  return result;
	}

	_baseRange = baseRange;
	return _baseRange;
}

/** Used as references for various `Number` constants. */

var isLength_1;
var hasRequiredIsLength;

function requireIsLength () {
	if (hasRequiredIsLength) return isLength_1;
	hasRequiredIsLength = 1;
	var MAX_SAFE_INTEGER = 9007199254740991;

	/**
	 * Checks if `value` is a valid array-like length.
	 *
	 * **Note:** This method is loosely based on
	 * [`ToLength`](http://ecma-international.org/ecma-262/7.0/#sec-tolength).
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a valid length, else `false`.
	 * @example
	 *
	 * _.isLength(3);
	 * // => true
	 *
	 * _.isLength(Number.MIN_VALUE);
	 * // => false
	 *
	 * _.isLength(Infinity);
	 * // => false
	 *
	 * _.isLength('3');
	 * // => false
	 */
	function isLength(value) {
	  return typeof value == 'number' &&
	    value > -1 && value % 1 == 0 && value <= MAX_SAFE_INTEGER;
	}

	isLength_1 = isLength;
	return isLength_1;
}

var isArrayLike_1;
var hasRequiredIsArrayLike;

function requireIsArrayLike () {
	if (hasRequiredIsArrayLike) return isArrayLike_1;
	hasRequiredIsArrayLike = 1;
	var isFunction = requireIsFunction(),
	    isLength = requireIsLength();

	/**
	 * Checks if `value` is array-like. A value is considered array-like if it's
	 * not a function and has a `value.length` that's an integer greater than or
	 * equal to `0` and less than or equal to `Number.MAX_SAFE_INTEGER`.
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is array-like, else `false`.
	 * @example
	 *
	 * _.isArrayLike([1, 2, 3]);
	 * // => true
	 *
	 * _.isArrayLike(document.body.children);
	 * // => true
	 *
	 * _.isArrayLike('abc');
	 * // => true
	 *
	 * _.isArrayLike(_.noop);
	 * // => false
	 */
	function isArrayLike(value) {
	  return value != null && isLength(value.length) && !isFunction(value);
	}

	isArrayLike_1 = isArrayLike;
	return isArrayLike_1;
}

/** Used as references for various `Number` constants. */

var _isIndex;
var hasRequired_isIndex;

function require_isIndex () {
	if (hasRequired_isIndex) return _isIndex;
	hasRequired_isIndex = 1;
	var MAX_SAFE_INTEGER = 9007199254740991;

	/** Used to detect unsigned integer values. */
	var reIsUint = /^(?:0|[1-9]\d*)$/;

	/**
	 * Checks if `value` is a valid array-like index.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @param {number} [length=MAX_SAFE_INTEGER] The upper bounds of a valid index.
	 * @returns {boolean} Returns `true` if `value` is a valid index, else `false`.
	 */
	function isIndex(value, length) {
	  var type = typeof value;
	  length = length == null ? MAX_SAFE_INTEGER : length;

	  return !!length &&
	    (type == 'number' ||
	      (type != 'symbol' && reIsUint.test(value))) &&
	        (value > -1 && value % 1 == 0 && value < length);
	}

	_isIndex = isIndex;
	return _isIndex;
}

var _isIterateeCall;
var hasRequired_isIterateeCall;

function require_isIterateeCall () {
	if (hasRequired_isIterateeCall) return _isIterateeCall;
	hasRequired_isIterateeCall = 1;
	var eq = requireEq(),
	    isArrayLike = requireIsArrayLike(),
	    isIndex = require_isIndex(),
	    isObject = requireIsObject();

	/**
	 * Checks if the given arguments are from an iteratee call.
	 *
	 * @private
	 * @param {*} value The potential iteratee value argument.
	 * @param {*} index The potential iteratee index or key argument.
	 * @param {*} object The potential iteratee object argument.
	 * @returns {boolean} Returns `true` if the arguments are from an iteratee call,
	 *  else `false`.
	 */
	function isIterateeCall(value, index, object) {
	  if (!isObject(object)) {
	    return false;
	  }
	  var type = typeof index;
	  if (type == 'number'
	        ? (isArrayLike(object) && isIndex(index, object.length))
	        : (type == 'string' && index in object)
	      ) {
	    return eq(object[index], value);
	  }
	  return false;
	}

	_isIterateeCall = isIterateeCall;
	return _isIterateeCall;
}

/** Used to match a single whitespace character. */

var _trimmedEndIndex;
var hasRequired_trimmedEndIndex;

function require_trimmedEndIndex () {
	if (hasRequired_trimmedEndIndex) return _trimmedEndIndex;
	hasRequired_trimmedEndIndex = 1;
	var reWhitespace = /\s/;

	/**
	 * Used by `_.trim` and `_.trimEnd` to get the index of the last non-whitespace
	 * character of `string`.
	 *
	 * @private
	 * @param {string} string The string to inspect.
	 * @returns {number} Returns the index of the last non-whitespace character.
	 */
	function trimmedEndIndex(string) {
	  var index = string.length;

	  while (index-- && reWhitespace.test(string.charAt(index))) {}
	  return index;
	}

	_trimmedEndIndex = trimmedEndIndex;
	return _trimmedEndIndex;
}

var _baseTrim;
var hasRequired_baseTrim;

function require_baseTrim () {
	if (hasRequired_baseTrim) return _baseTrim;
	hasRequired_baseTrim = 1;
	var trimmedEndIndex = require_trimmedEndIndex();

	/** Used to match leading whitespace. */
	var reTrimStart = /^\s+/;

	/**
	 * The base implementation of `_.trim`.
	 *
	 * @private
	 * @param {string} string The string to trim.
	 * @returns {string} Returns the trimmed string.
	 */
	function baseTrim(string) {
	  return string
	    ? string.slice(0, trimmedEndIndex(string) + 1).replace(reTrimStart, '')
	    : string;
	}

	_baseTrim = baseTrim;
	return _baseTrim;
}

var toNumber_1;
var hasRequiredToNumber;

function requireToNumber () {
	if (hasRequiredToNumber) return toNumber_1;
	hasRequiredToNumber = 1;
	var baseTrim = require_baseTrim(),
	    isObject = requireIsObject(),
	    isSymbol = requireIsSymbol();

	/** Used as references for various `Number` constants. */
	var NAN = 0 / 0;

	/** Used to detect bad signed hexadecimal string values. */
	var reIsBadHex = /^[-+]0x[0-9a-f]+$/i;

	/** Used to detect binary string values. */
	var reIsBinary = /^0b[01]+$/i;

	/** Used to detect octal string values. */
	var reIsOctal = /^0o[0-7]+$/i;

	/** Built-in method references without a dependency on `root`. */
	var freeParseInt = parseInt;

	/**
	 * Converts `value` to a number.
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Lang
	 * @param {*} value The value to process.
	 * @returns {number} Returns the number.
	 * @example
	 *
	 * _.toNumber(3.2);
	 * // => 3.2
	 *
	 * _.toNumber(Number.MIN_VALUE);
	 * // => 5e-324
	 *
	 * _.toNumber(Infinity);
	 * // => Infinity
	 *
	 * _.toNumber('3.2');
	 * // => 3.2
	 */
	function toNumber(value) {
	  if (typeof value == 'number') {
	    return value;
	  }
	  if (isSymbol(value)) {
	    return NAN;
	  }
	  if (isObject(value)) {
	    var other = typeof value.valueOf == 'function' ? value.valueOf() : value;
	    value = isObject(other) ? (other + '') : other;
	  }
	  if (typeof value != 'string') {
	    return value === 0 ? value : +value;
	  }
	  value = baseTrim(value);
	  var isBinary = reIsBinary.test(value);
	  return (isBinary || reIsOctal.test(value))
	    ? freeParseInt(value.slice(2), isBinary ? 2 : 8)
	    : (reIsBadHex.test(value) ? NAN : +value);
	}

	toNumber_1 = toNumber;
	return toNumber_1;
}

var toFinite_1;
var hasRequiredToFinite;

function requireToFinite () {
	if (hasRequiredToFinite) return toFinite_1;
	hasRequiredToFinite = 1;
	var toNumber = requireToNumber();

	/** Used as references for various `Number` constants. */
	var INFINITY = 1 / 0,
	    MAX_INTEGER = 1.7976931348623157e+308;

	/**
	 * Converts `value` to a finite number.
	 *
	 * @static
	 * @memberOf _
	 * @since 4.12.0
	 * @category Lang
	 * @param {*} value The value to convert.
	 * @returns {number} Returns the converted number.
	 * @example
	 *
	 * _.toFinite(3.2);
	 * // => 3.2
	 *
	 * _.toFinite(Number.MIN_VALUE);
	 * // => 5e-324
	 *
	 * _.toFinite(Infinity);
	 * // => 1.7976931348623157e+308
	 *
	 * _.toFinite('3.2');
	 * // => 3.2
	 */
	function toFinite(value) {
	  if (!value) {
	    return value === 0 ? value : 0;
	  }
	  value = toNumber(value);
	  if (value === INFINITY || value === -INFINITY) {
	    var sign = (value < 0 ? -1 : 1);
	    return sign * MAX_INTEGER;
	  }
	  return value === value ? value : 0;
	}

	toFinite_1 = toFinite;
	return toFinite_1;
}

var _createRange;
var hasRequired_createRange;

function require_createRange () {
	if (hasRequired_createRange) return _createRange;
	hasRequired_createRange = 1;
	var baseRange = require_baseRange(),
	    isIterateeCall = require_isIterateeCall(),
	    toFinite = requireToFinite();

	/**
	 * Creates a `_.range` or `_.rangeRight` function.
	 *
	 * @private
	 * @param {boolean} [fromRight] Specify iterating from right to left.
	 * @returns {Function} Returns the new range function.
	 */
	function createRange(fromRight) {
	  return function(start, end, step) {
	    if (step && typeof step != 'number' && isIterateeCall(start, end, step)) {
	      end = step = undefined;
	    }
	    // Ensure the sign of `-0` is preserved.
	    start = toFinite(start);
	    if (end === undefined) {
	      end = start;
	      start = 0;
	    } else {
	      end = toFinite(end);
	    }
	    step = step === undefined ? (start < end ? 1 : -1) : toFinite(step);
	    return baseRange(start, end, step, fromRight);
	  };
	}

	_createRange = createRange;
	return _createRange;
}

var range_1;
var hasRequiredRange;

function requireRange () {
	if (hasRequiredRange) return range_1;
	hasRequiredRange = 1;
	var createRange = require_createRange();

	/**
	 * Creates an array of numbers (positive and/or negative) progressing from
	 * `start` up to, but not including, `end`. A step of `-1` is used if a negative
	 * `start` is specified without an `end` or `step`. If `end` is not specified,
	 * it's set to `start` with `start` then set to `0`.
	 *
	 * **Note:** JavaScript follows the IEEE-754 standard for resolving
	 * floating-point values which can produce unexpected results.
	 *
	 * @static
	 * @since 0.1.0
	 * @memberOf _
	 * @category Util
	 * @param {number} [start=0] The start of the range.
	 * @param {number} end The end of the range.
	 * @param {number} [step=1] The value to increment or decrement by.
	 * @returns {Array} Returns the range of numbers.
	 * @see _.inRange, _.rangeRight
	 * @example
	 *
	 * _.range(4);
	 * // => [0, 1, 2, 3]
	 *
	 * _.range(-4);
	 * // => [0, -1, -2, -3]
	 *
	 * _.range(1, 5);
	 * // => [1, 2, 3, 4]
	 *
	 * _.range(0, 20, 5);
	 * // => [0, 5, 10, 15]
	 *
	 * _.range(0, -4, -1);
	 * // => [0, -1, -2, -3]
	 *
	 * _.range(1, 4, 0);
	 * // => [1, 1, 1]
	 *
	 * _.range(0);
	 * // => []
	 */
	var range = createRange();

	range_1 = range;
	return range_1;
}

var rangeExports = requireRange();
var range = /*@__PURE__*/getDefaultExportFromCjs(rangeExports);

var _stackClear;
var hasRequired_stackClear;

function require_stackClear () {
	if (hasRequired_stackClear) return _stackClear;
	hasRequired_stackClear = 1;
	var ListCache = require_ListCache();

	/**
	 * Removes all key-value entries from the stack.
	 *
	 * @private
	 * @name clear
	 * @memberOf Stack
	 */
	function stackClear() {
	  this.__data__ = new ListCache;
	  this.size = 0;
	}

	_stackClear = stackClear;
	return _stackClear;
}

/**
 * Removes `key` and its value from the stack.
 *
 * @private
 * @name delete
 * @memberOf Stack
 * @param {string} key The key of the value to remove.
 * @returns {boolean} Returns `true` if the entry was removed, else `false`.
 */

var _stackDelete;
var hasRequired_stackDelete;

function require_stackDelete () {
	if (hasRequired_stackDelete) return _stackDelete;
	hasRequired_stackDelete = 1;
	function stackDelete(key) {
	  var data = this.__data__,
	      result = data['delete'](key);

	  this.size = data.size;
	  return result;
	}

	_stackDelete = stackDelete;
	return _stackDelete;
}

/**
 * Gets the stack value for `key`.
 *
 * @private
 * @name get
 * @memberOf Stack
 * @param {string} key The key of the value to get.
 * @returns {*} Returns the entry value.
 */

var _stackGet;
var hasRequired_stackGet;

function require_stackGet () {
	if (hasRequired_stackGet) return _stackGet;
	hasRequired_stackGet = 1;
	function stackGet(key) {
	  return this.__data__.get(key);
	}

	_stackGet = stackGet;
	return _stackGet;
}

/**
 * Checks if a stack value for `key` exists.
 *
 * @private
 * @name has
 * @memberOf Stack
 * @param {string} key The key of the entry to check.
 * @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
 */

var _stackHas;
var hasRequired_stackHas;

function require_stackHas () {
	if (hasRequired_stackHas) return _stackHas;
	hasRequired_stackHas = 1;
	function stackHas(key) {
	  return this.__data__.has(key);
	}

	_stackHas = stackHas;
	return _stackHas;
}

var _stackSet;
var hasRequired_stackSet;

function require_stackSet () {
	if (hasRequired_stackSet) return _stackSet;
	hasRequired_stackSet = 1;
	var ListCache = require_ListCache(),
	    Map = require_Map(),
	    MapCache = require_MapCache();

	/** Used as the size to enable large array optimizations. */
	var LARGE_ARRAY_SIZE = 200;

	/**
	 * Sets the stack `key` to `value`.
	 *
	 * @private
	 * @name set
	 * @memberOf Stack
	 * @param {string} key The key of the value to set.
	 * @param {*} value The value to set.
	 * @returns {Object} Returns the stack cache instance.
	 */
	function stackSet(key, value) {
	  var data = this.__data__;
	  if (data instanceof ListCache) {
	    var pairs = data.__data__;
	    if (!Map || (pairs.length < LARGE_ARRAY_SIZE - 1)) {
	      pairs.push([key, value]);
	      this.size = ++data.size;
	      return this;
	    }
	    data = this.__data__ = new MapCache(pairs);
	  }
	  data.set(key, value);
	  this.size = data.size;
	  return this;
	}

	_stackSet = stackSet;
	return _stackSet;
}

var _Stack;
var hasRequired_Stack;

function require_Stack () {
	if (hasRequired_Stack) return _Stack;
	hasRequired_Stack = 1;
	var ListCache = require_ListCache(),
	    stackClear = require_stackClear(),
	    stackDelete = require_stackDelete(),
	    stackGet = require_stackGet(),
	    stackHas = require_stackHas(),
	    stackSet = require_stackSet();

	/**
	 * Creates a stack cache object to store key-value pairs.
	 *
	 * @private
	 * @constructor
	 * @param {Array} [entries] The key-value pairs to cache.
	 */
	function Stack(entries) {
	  var data = this.__data__ = new ListCache(entries);
	  this.size = data.size;
	}

	// Add methods to `Stack`.
	Stack.prototype.clear = stackClear;
	Stack.prototype['delete'] = stackDelete;
	Stack.prototype.get = stackGet;
	Stack.prototype.has = stackHas;
	Stack.prototype.set = stackSet;

	_Stack = Stack;
	return _Stack;
}

/**
 * A specialized version of `_.some` for arrays without support for iteratee
 * shorthands.
 *
 * @private
 * @param {Array} [array] The array to iterate over.
 * @param {Function} predicate The function invoked per iteration.
 * @returns {boolean} Returns `true` if any element passes the predicate check,
 *  else `false`.
 */

var _arraySome;
var hasRequired_arraySome;

function require_arraySome () {
	if (hasRequired_arraySome) return _arraySome;
	hasRequired_arraySome = 1;
	function arraySome(array, predicate) {
	  var index = -1,
	      length = array == null ? 0 : array.length;

	  while (++index < length) {
	    if (predicate(array[index], index, array)) {
	      return true;
	    }
	  }
	  return false;
	}

	_arraySome = arraySome;
	return _arraySome;
}

var _equalArrays;
var hasRequired_equalArrays;

function require_equalArrays () {
	if (hasRequired_equalArrays) return _equalArrays;
	hasRequired_equalArrays = 1;
	var SetCache = require_SetCache(),
	    arraySome = require_arraySome(),
	    cacheHas = require_cacheHas();

	/** Used to compose bitmasks for value comparisons. */
	var COMPARE_PARTIAL_FLAG = 1,
	    COMPARE_UNORDERED_FLAG = 2;

	/**
	 * A specialized version of `baseIsEqualDeep` for arrays with support for
	 * partial deep comparisons.
	 *
	 * @private
	 * @param {Array} array The array to compare.
	 * @param {Array} other The other array to compare.
	 * @param {number} bitmask The bitmask flags. See `baseIsEqual` for more details.
	 * @param {Function} customizer The function to customize comparisons.
	 * @param {Function} equalFunc The function to determine equivalents of values.
	 * @param {Object} stack Tracks traversed `array` and `other` objects.
	 * @returns {boolean} Returns `true` if the arrays are equivalent, else `false`.
	 */
	function equalArrays(array, other, bitmask, customizer, equalFunc, stack) {
	  var isPartial = bitmask & COMPARE_PARTIAL_FLAG,
	      arrLength = array.length,
	      othLength = other.length;

	  if (arrLength != othLength && !(isPartial && othLength > arrLength)) {
	    return false;
	  }
	  // Check that cyclic values are equal.
	  var arrStacked = stack.get(array);
	  var othStacked = stack.get(other);
	  if (arrStacked && othStacked) {
	    return arrStacked == other && othStacked == array;
	  }
	  var index = -1,
	      result = true,
	      seen = (bitmask & COMPARE_UNORDERED_FLAG) ? new SetCache : undefined;

	  stack.set(array, other);
	  stack.set(other, array);

	  // Ignore non-index properties.
	  while (++index < arrLength) {
	    var arrValue = array[index],
	        othValue = other[index];

	    if (customizer) {
	      var compared = isPartial
	        ? customizer(othValue, arrValue, index, other, array, stack)
	        : customizer(arrValue, othValue, index, array, other, stack);
	    }
	    if (compared !== undefined) {
	      if (compared) {
	        continue;
	      }
	      result = false;
	      break;
	    }
	    // Recursively compare arrays (susceptible to call stack limits).
	    if (seen) {
	      if (!arraySome(other, function(othValue, othIndex) {
	            if (!cacheHas(seen, othIndex) &&
	                (arrValue === othValue || equalFunc(arrValue, othValue, bitmask, customizer, stack))) {
	              return seen.push(othIndex);
	            }
	          })) {
	        result = false;
	        break;
	      }
	    } else if (!(
	          arrValue === othValue ||
	            equalFunc(arrValue, othValue, bitmask, customizer, stack)
	        )) {
	      result = false;
	      break;
	    }
	  }
	  stack['delete'](array);
	  stack['delete'](other);
	  return result;
	}

	_equalArrays = equalArrays;
	return _equalArrays;
}

var _Uint8Array;
var hasRequired_Uint8Array;

function require_Uint8Array () {
	if (hasRequired_Uint8Array) return _Uint8Array;
	hasRequired_Uint8Array = 1;
	var root = require_root();

	/** Built-in value references. */
	var Uint8Array = root.Uint8Array;

	_Uint8Array = Uint8Array;
	return _Uint8Array;
}

/**
 * Converts `map` to its key-value pairs.
 *
 * @private
 * @param {Object} map The map to convert.
 * @returns {Array} Returns the key-value pairs.
 */

var _mapToArray;
var hasRequired_mapToArray;

function require_mapToArray () {
	if (hasRequired_mapToArray) return _mapToArray;
	hasRequired_mapToArray = 1;
	function mapToArray(map) {
	  var index = -1,
	      result = Array(map.size);

	  map.forEach(function(value, key) {
	    result[++index] = [key, value];
	  });
	  return result;
	}

	_mapToArray = mapToArray;
	return _mapToArray;
}

var _equalByTag;
var hasRequired_equalByTag;

function require_equalByTag () {
	if (hasRequired_equalByTag) return _equalByTag;
	hasRequired_equalByTag = 1;
	var Symbol = require_Symbol(),
	    Uint8Array = require_Uint8Array(),
	    eq = requireEq(),
	    equalArrays = require_equalArrays(),
	    mapToArray = require_mapToArray(),
	    setToArray = require_setToArray();

	/** Used to compose bitmasks for value comparisons. */
	var COMPARE_PARTIAL_FLAG = 1,
	    COMPARE_UNORDERED_FLAG = 2;

	/** `Object#toString` result references. */
	var boolTag = '[object Boolean]',
	    dateTag = '[object Date]',
	    errorTag = '[object Error]',
	    mapTag = '[object Map]',
	    numberTag = '[object Number]',
	    regexpTag = '[object RegExp]',
	    setTag = '[object Set]',
	    stringTag = '[object String]',
	    symbolTag = '[object Symbol]';

	var arrayBufferTag = '[object ArrayBuffer]',
	    dataViewTag = '[object DataView]';

	/** Used to convert symbols to primitives and strings. */
	var symbolProto = Symbol ? Symbol.prototype : undefined,
	    symbolValueOf = symbolProto ? symbolProto.valueOf : undefined;

	/**
	 * A specialized version of `baseIsEqualDeep` for comparing objects of
	 * the same `toStringTag`.
	 *
	 * **Note:** This function only supports comparing values with tags of
	 * `Boolean`, `Date`, `Error`, `Number`, `RegExp`, or `String`.
	 *
	 * @private
	 * @param {Object} object The object to compare.
	 * @param {Object} other The other object to compare.
	 * @param {string} tag The `toStringTag` of the objects to compare.
	 * @param {number} bitmask The bitmask flags. See `baseIsEqual` for more details.
	 * @param {Function} customizer The function to customize comparisons.
	 * @param {Function} equalFunc The function to determine equivalents of values.
	 * @param {Object} stack Tracks traversed `object` and `other` objects.
	 * @returns {boolean} Returns `true` if the objects are equivalent, else `false`.
	 */
	function equalByTag(object, other, tag, bitmask, customizer, equalFunc, stack) {
	  switch (tag) {
	    case dataViewTag:
	      if ((object.byteLength != other.byteLength) ||
	          (object.byteOffset != other.byteOffset)) {
	        return false;
	      }
	      object = object.buffer;
	      other = other.buffer;

	    case arrayBufferTag:
	      if ((object.byteLength != other.byteLength) ||
	          !equalFunc(new Uint8Array(object), new Uint8Array(other))) {
	        return false;
	      }
	      return true;

	    case boolTag:
	    case dateTag:
	    case numberTag:
	      // Coerce booleans to `1` or `0` and dates to milliseconds.
	      // Invalid dates are coerced to `NaN`.
	      return eq(+object, +other);

	    case errorTag:
	      return object.name == other.name && object.message == other.message;

	    case regexpTag:
	    case stringTag:
	      // Coerce regexes to strings and treat strings, primitives and objects,
	      // as equal. See http://www.ecma-international.org/ecma-262/7.0/#sec-regexp.prototype.tostring
	      // for more details.
	      return object == (other + '');

	    case mapTag:
	      var convert = mapToArray;

	    case setTag:
	      var isPartial = bitmask & COMPARE_PARTIAL_FLAG;
	      convert || (convert = setToArray);

	      if (object.size != other.size && !isPartial) {
	        return false;
	      }
	      // Assume cyclic values are equal.
	      var stacked = stack.get(object);
	      if (stacked) {
	        return stacked == other;
	      }
	      bitmask |= COMPARE_UNORDERED_FLAG;

	      // Recursively compare objects (susceptible to call stack limits).
	      stack.set(object, other);
	      var result = equalArrays(convert(object), convert(other), bitmask, customizer, equalFunc, stack);
	      stack['delete'](object);
	      return result;

	    case symbolTag:
	      if (symbolValueOf) {
	        return symbolValueOf.call(object) == symbolValueOf.call(other);
	      }
	  }
	  return false;
	}

	_equalByTag = equalByTag;
	return _equalByTag;
}

/**
 * Appends the elements of `values` to `array`.
 *
 * @private
 * @param {Array} array The array to modify.
 * @param {Array} values The values to append.
 * @returns {Array} Returns `array`.
 */

var _arrayPush;
var hasRequired_arrayPush;

function require_arrayPush () {
	if (hasRequired_arrayPush) return _arrayPush;
	hasRequired_arrayPush = 1;
	function arrayPush(array, values) {
	  var index = -1,
	      length = values.length,
	      offset = array.length;

	  while (++index < length) {
	    array[offset + index] = values[index];
	  }
	  return array;
	}

	_arrayPush = arrayPush;
	return _arrayPush;
}

var _baseGetAllKeys;
var hasRequired_baseGetAllKeys;

function require_baseGetAllKeys () {
	if (hasRequired_baseGetAllKeys) return _baseGetAllKeys;
	hasRequired_baseGetAllKeys = 1;
	var arrayPush = require_arrayPush(),
	    isArray = requireIsArray();

	/**
	 * The base implementation of `getAllKeys` and `getAllKeysIn` which uses
	 * `keysFunc` and `symbolsFunc` to get the enumerable property names and
	 * symbols of `object`.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @param {Function} keysFunc The function to get the keys of `object`.
	 * @param {Function} symbolsFunc The function to get the symbols of `object`.
	 * @returns {Array} Returns the array of property names and symbols.
	 */
	function baseGetAllKeys(object, keysFunc, symbolsFunc) {
	  var result = keysFunc(object);
	  return isArray(object) ? result : arrayPush(result, symbolsFunc(object));
	}

	_baseGetAllKeys = baseGetAllKeys;
	return _baseGetAllKeys;
}

/**
 * A specialized version of `_.filter` for arrays without support for
 * iteratee shorthands.
 *
 * @private
 * @param {Array} [array] The array to iterate over.
 * @param {Function} predicate The function invoked per iteration.
 * @returns {Array} Returns the new filtered array.
 */

var _arrayFilter;
var hasRequired_arrayFilter;

function require_arrayFilter () {
	if (hasRequired_arrayFilter) return _arrayFilter;
	hasRequired_arrayFilter = 1;
	function arrayFilter(array, predicate) {
	  var index = -1,
	      length = array == null ? 0 : array.length,
	      resIndex = 0,
	      result = [];

	  while (++index < length) {
	    var value = array[index];
	    if (predicate(value, index, array)) {
	      result[resIndex++] = value;
	    }
	  }
	  return result;
	}

	_arrayFilter = arrayFilter;
	return _arrayFilter;
}

/**
 * This method returns a new empty array.
 *
 * @static
 * @memberOf _
 * @since 4.13.0
 * @category Util
 * @returns {Array} Returns the new empty array.
 * @example
 *
 * var arrays = _.times(2, _.stubArray);
 *
 * console.log(arrays);
 * // => [[], []]
 *
 * console.log(arrays[0] === arrays[1]);
 * // => false
 */

var stubArray_1;
var hasRequiredStubArray;

function requireStubArray () {
	if (hasRequiredStubArray) return stubArray_1;
	hasRequiredStubArray = 1;
	function stubArray() {
	  return [];
	}

	stubArray_1 = stubArray;
	return stubArray_1;
}

var _getSymbols;
var hasRequired_getSymbols;

function require_getSymbols () {
	if (hasRequired_getSymbols) return _getSymbols;
	hasRequired_getSymbols = 1;
	var arrayFilter = require_arrayFilter(),
	    stubArray = requireStubArray();

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Built-in value references. */
	var propertyIsEnumerable = objectProto.propertyIsEnumerable;

	/* Built-in method references for those with the same name as other `lodash` methods. */
	var nativeGetSymbols = Object.getOwnPropertySymbols;

	/**
	 * Creates an array of the own enumerable symbols of `object`.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @returns {Array} Returns the array of symbols.
	 */
	var getSymbols = !nativeGetSymbols ? stubArray : function(object) {
	  if (object == null) {
	    return [];
	  }
	  object = Object(object);
	  return arrayFilter(nativeGetSymbols(object), function(symbol) {
	    return propertyIsEnumerable.call(object, symbol);
	  });
	};

	_getSymbols = getSymbols;
	return _getSymbols;
}

/**
 * The base implementation of `_.times` without support for iteratee shorthands
 * or max array length checks.
 *
 * @private
 * @param {number} n The number of times to invoke `iteratee`.
 * @param {Function} iteratee The function invoked per iteration.
 * @returns {Array} Returns the array of results.
 */

var _baseTimes;
var hasRequired_baseTimes;

function require_baseTimes () {
	if (hasRequired_baseTimes) return _baseTimes;
	hasRequired_baseTimes = 1;
	function baseTimes(n, iteratee) {
	  var index = -1,
	      result = Array(n);

	  while (++index < n) {
	    result[index] = iteratee(index);
	  }
	  return result;
	}

	_baseTimes = baseTimes;
	return _baseTimes;
}

var _baseIsArguments;
var hasRequired_baseIsArguments;

function require_baseIsArguments () {
	if (hasRequired_baseIsArguments) return _baseIsArguments;
	hasRequired_baseIsArguments = 1;
	var baseGetTag = require_baseGetTag(),
	    isObjectLike = requireIsObjectLike();

	/** `Object#toString` result references. */
	var argsTag = '[object Arguments]';

	/**
	 * The base implementation of `_.isArguments`.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is an `arguments` object,
	 */
	function baseIsArguments(value) {
	  return isObjectLike(value) && baseGetTag(value) == argsTag;
	}

	_baseIsArguments = baseIsArguments;
	return _baseIsArguments;
}

var isArguments_1;
var hasRequiredIsArguments;

function requireIsArguments () {
	if (hasRequiredIsArguments) return isArguments_1;
	hasRequiredIsArguments = 1;
	var baseIsArguments = require_baseIsArguments(),
	    isObjectLike = requireIsObjectLike();

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/** Built-in value references. */
	var propertyIsEnumerable = objectProto.propertyIsEnumerable;

	/**
	 * Checks if `value` is likely an `arguments` object.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is an `arguments` object,
	 *  else `false`.
	 * @example
	 *
	 * _.isArguments(function() { return arguments; }());
	 * // => true
	 *
	 * _.isArguments([1, 2, 3]);
	 * // => false
	 */
	var isArguments = baseIsArguments(function() { return arguments; }()) ? baseIsArguments : function(value) {
	  return isObjectLike(value) && hasOwnProperty.call(value, 'callee') &&
	    !propertyIsEnumerable.call(value, 'callee');
	};

	isArguments_1 = isArguments;
	return isArguments_1;
}

var isBuffer = {exports: {}};

/**
 * This method returns `false`.
 *
 * @static
 * @memberOf _
 * @since 4.13.0
 * @category Util
 * @returns {boolean} Returns `false`.
 * @example
 *
 * _.times(2, _.stubFalse);
 * // => [false, false]
 */

var stubFalse_1;
var hasRequiredStubFalse;

function requireStubFalse () {
	if (hasRequiredStubFalse) return stubFalse_1;
	hasRequiredStubFalse = 1;
	function stubFalse() {
	  return false;
	}

	stubFalse_1 = stubFalse;
	return stubFalse_1;
}

isBuffer.exports;

var hasRequiredIsBuffer;

function requireIsBuffer () {
	if (hasRequiredIsBuffer) return isBuffer.exports;
	hasRequiredIsBuffer = 1;
	(function (module, exports) {
		var root = require_root(),
		    stubFalse = requireStubFalse();

		/** Detect free variable `exports`. */
		var freeExports = exports && !exports.nodeType && exports;

		/** Detect free variable `module`. */
		var freeModule = freeExports && 'object' == 'object' && module && !module.nodeType && module;

		/** Detect the popular CommonJS extension `module.exports`. */
		var moduleExports = freeModule && freeModule.exports === freeExports;

		/** Built-in value references. */
		var Buffer = moduleExports ? root.Buffer : undefined;

		/* Built-in method references for those with the same name as other `lodash` methods. */
		var nativeIsBuffer = Buffer ? Buffer.isBuffer : undefined;

		/**
		 * Checks if `value` is a buffer.
		 *
		 * @static
		 * @memberOf _
		 * @since 4.3.0
		 * @category Lang
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is a buffer, else `false`.
		 * @example
		 *
		 * _.isBuffer(new Buffer(2));
		 * // => true
		 *
		 * _.isBuffer(new Uint8Array(2));
		 * // => false
		 */
		var isBuffer = nativeIsBuffer || stubFalse;

		module.exports = isBuffer; 
	} (isBuffer, isBuffer.exports));
	return isBuffer.exports;
}

var _baseIsTypedArray;
var hasRequired_baseIsTypedArray;

function require_baseIsTypedArray () {
	if (hasRequired_baseIsTypedArray) return _baseIsTypedArray;
	hasRequired_baseIsTypedArray = 1;
	var baseGetTag = require_baseGetTag(),
	    isLength = requireIsLength(),
	    isObjectLike = requireIsObjectLike();

	/** `Object#toString` result references. */
	var argsTag = '[object Arguments]',
	    arrayTag = '[object Array]',
	    boolTag = '[object Boolean]',
	    dateTag = '[object Date]',
	    errorTag = '[object Error]',
	    funcTag = '[object Function]',
	    mapTag = '[object Map]',
	    numberTag = '[object Number]',
	    objectTag = '[object Object]',
	    regexpTag = '[object RegExp]',
	    setTag = '[object Set]',
	    stringTag = '[object String]',
	    weakMapTag = '[object WeakMap]';

	var arrayBufferTag = '[object ArrayBuffer]',
	    dataViewTag = '[object DataView]',
	    float32Tag = '[object Float32Array]',
	    float64Tag = '[object Float64Array]',
	    int8Tag = '[object Int8Array]',
	    int16Tag = '[object Int16Array]',
	    int32Tag = '[object Int32Array]',
	    uint8Tag = '[object Uint8Array]',
	    uint8ClampedTag = '[object Uint8ClampedArray]',
	    uint16Tag = '[object Uint16Array]',
	    uint32Tag = '[object Uint32Array]';

	/** Used to identify `toStringTag` values of typed arrays. */
	var typedArrayTags = {};
	typedArrayTags[float32Tag] = typedArrayTags[float64Tag] =
	typedArrayTags[int8Tag] = typedArrayTags[int16Tag] =
	typedArrayTags[int32Tag] = typedArrayTags[uint8Tag] =
	typedArrayTags[uint8ClampedTag] = typedArrayTags[uint16Tag] =
	typedArrayTags[uint32Tag] = true;
	typedArrayTags[argsTag] = typedArrayTags[arrayTag] =
	typedArrayTags[arrayBufferTag] = typedArrayTags[boolTag] =
	typedArrayTags[dataViewTag] = typedArrayTags[dateTag] =
	typedArrayTags[errorTag] = typedArrayTags[funcTag] =
	typedArrayTags[mapTag] = typedArrayTags[numberTag] =
	typedArrayTags[objectTag] = typedArrayTags[regexpTag] =
	typedArrayTags[setTag] = typedArrayTags[stringTag] =
	typedArrayTags[weakMapTag] = false;

	/**
	 * The base implementation of `_.isTypedArray` without Node.js optimizations.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a typed array, else `false`.
	 */
	function baseIsTypedArray(value) {
	  return isObjectLike(value) &&
	    isLength(value.length) && !!typedArrayTags[baseGetTag(value)];
	}

	_baseIsTypedArray = baseIsTypedArray;
	return _baseIsTypedArray;
}

/**
 * The base implementation of `_.unary` without support for storing metadata.
 *
 * @private
 * @param {Function} func The function to cap arguments for.
 * @returns {Function} Returns the new capped function.
 */

var _baseUnary;
var hasRequired_baseUnary;

function require_baseUnary () {
	if (hasRequired_baseUnary) return _baseUnary;
	hasRequired_baseUnary = 1;
	function baseUnary(func) {
	  return function(value) {
	    return func(value);
	  };
	}

	_baseUnary = baseUnary;
	return _baseUnary;
}

var _nodeUtil = {exports: {}};

_nodeUtil.exports;

var hasRequired_nodeUtil;

function require_nodeUtil () {
	if (hasRequired_nodeUtil) return _nodeUtil.exports;
	hasRequired_nodeUtil = 1;
	(function (module, exports) {
		var freeGlobal = require_freeGlobal();

		/** Detect free variable `exports`. */
		var freeExports = exports && !exports.nodeType && exports;

		/** Detect free variable `module`. */
		var freeModule = freeExports && 'object' == 'object' && module && !module.nodeType && module;

		/** Detect the popular CommonJS extension `module.exports`. */
		var moduleExports = freeModule && freeModule.exports === freeExports;

		/** Detect free variable `process` from Node.js. */
		var freeProcess = moduleExports && freeGlobal.process;

		/** Used to access faster Node.js helpers. */
		var nodeUtil = (function() {
		  try {
		    // Use `util.types` for Node.js 10+.
		    var types = freeModule && freeModule.require && freeModule.require('util').types;

		    if (types) {
		      return types;
		    }

		    // Legacy `process.binding('util')` for Node.js < 10.
		    return freeProcess && freeProcess.binding && freeProcess.binding('util');
		  } catch (e) {}
		}());

		module.exports = nodeUtil; 
	} (_nodeUtil, _nodeUtil.exports));
	return _nodeUtil.exports;
}

var isTypedArray_1;
var hasRequiredIsTypedArray;

function requireIsTypedArray () {
	if (hasRequiredIsTypedArray) return isTypedArray_1;
	hasRequiredIsTypedArray = 1;
	var baseIsTypedArray = require_baseIsTypedArray(),
	    baseUnary = require_baseUnary(),
	    nodeUtil = require_nodeUtil();

	/* Node.js helper references. */
	var nodeIsTypedArray = nodeUtil && nodeUtil.isTypedArray;

	/**
	 * Checks if `value` is classified as a typed array.
	 *
	 * @static
	 * @memberOf _
	 * @since 3.0.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a typed array, else `false`.
	 * @example
	 *
	 * _.isTypedArray(new Uint8Array);
	 * // => true
	 *
	 * _.isTypedArray([]);
	 * // => false
	 */
	var isTypedArray = nodeIsTypedArray ? baseUnary(nodeIsTypedArray) : baseIsTypedArray;

	isTypedArray_1 = isTypedArray;
	return isTypedArray_1;
}

var _arrayLikeKeys;
var hasRequired_arrayLikeKeys;

function require_arrayLikeKeys () {
	if (hasRequired_arrayLikeKeys) return _arrayLikeKeys;
	hasRequired_arrayLikeKeys = 1;
	var baseTimes = require_baseTimes(),
	    isArguments = requireIsArguments(),
	    isArray = requireIsArray(),
	    isBuffer = requireIsBuffer(),
	    isIndex = require_isIndex(),
	    isTypedArray = requireIsTypedArray();

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * Creates an array of the enumerable property names of the array-like `value`.
	 *
	 * @private
	 * @param {*} value The value to query.
	 * @param {boolean} inherited Specify returning inherited property names.
	 * @returns {Array} Returns the array of property names.
	 */
	function arrayLikeKeys(value, inherited) {
	  var isArr = isArray(value),
	      isArg = !isArr && isArguments(value),
	      isBuff = !isArr && !isArg && isBuffer(value),
	      isType = !isArr && !isArg && !isBuff && isTypedArray(value),
	      skipIndexes = isArr || isArg || isBuff || isType,
	      result = skipIndexes ? baseTimes(value.length, String) : [],
	      length = result.length;

	  for (var key in value) {
	    if ((inherited || hasOwnProperty.call(value, key)) &&
	        !(skipIndexes && (
	           // Safari 9 has enumerable `arguments.length` in strict mode.
	           key == 'length' ||
	           // Node.js 0.10 has enumerable non-index properties on buffers.
	           (isBuff && (key == 'offset' || key == 'parent')) ||
	           // PhantomJS 2 has enumerable non-index properties on typed arrays.
	           (isType && (key == 'buffer' || key == 'byteLength' || key == 'byteOffset')) ||
	           // Skip index properties.
	           isIndex(key, length)
	        ))) {
	      result.push(key);
	    }
	  }
	  return result;
	}

	_arrayLikeKeys = arrayLikeKeys;
	return _arrayLikeKeys;
}

/** Used for built-in method references. */

var _isPrototype;
var hasRequired_isPrototype;

function require_isPrototype () {
	if (hasRequired_isPrototype) return _isPrototype;
	hasRequired_isPrototype = 1;
	var objectProto = Object.prototype;

	/**
	 * Checks if `value` is likely a prototype object.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a prototype, else `false`.
	 */
	function isPrototype(value) {
	  var Ctor = value && value.constructor,
	      proto = (typeof Ctor == 'function' && Ctor.prototype) || objectProto;

	  return value === proto;
	}

	_isPrototype = isPrototype;
	return _isPrototype;
}

var _nativeKeys;
var hasRequired_nativeKeys;

function require_nativeKeys () {
	if (hasRequired_nativeKeys) return _nativeKeys;
	hasRequired_nativeKeys = 1;
	var overArg = require_overArg();

	/* Built-in method references for those with the same name as other `lodash` methods. */
	var nativeKeys = overArg(Object.keys, Object);

	_nativeKeys = nativeKeys;
	return _nativeKeys;
}

var _baseKeys;
var hasRequired_baseKeys;

function require_baseKeys () {
	if (hasRequired_baseKeys) return _baseKeys;
	hasRequired_baseKeys = 1;
	var isPrototype = require_isPrototype(),
	    nativeKeys = require_nativeKeys();

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * The base implementation of `_.keys` which doesn't treat sparse arrays as dense.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @returns {Array} Returns the array of property names.
	 */
	function baseKeys(object) {
	  if (!isPrototype(object)) {
	    return nativeKeys(object);
	  }
	  var result = [];
	  for (var key in Object(object)) {
	    if (hasOwnProperty.call(object, key) && key != 'constructor') {
	      result.push(key);
	    }
	  }
	  return result;
	}

	_baseKeys = baseKeys;
	return _baseKeys;
}

var keys_1;
var hasRequiredKeys;

function requireKeys () {
	if (hasRequiredKeys) return keys_1;
	hasRequiredKeys = 1;
	var arrayLikeKeys = require_arrayLikeKeys(),
	    baseKeys = require_baseKeys(),
	    isArrayLike = requireIsArrayLike();

	/**
	 * Creates an array of the own enumerable property names of `object`.
	 *
	 * **Note:** Non-object values are coerced to objects. See the
	 * [ES spec](http://ecma-international.org/ecma-262/7.0/#sec-object.keys)
	 * for more details.
	 *
	 * @static
	 * @since 0.1.0
	 * @memberOf _
	 * @category Object
	 * @param {Object} object The object to query.
	 * @returns {Array} Returns the array of property names.
	 * @example
	 *
	 * function Foo() {
	 *   this.a = 1;
	 *   this.b = 2;
	 * }
	 *
	 * Foo.prototype.c = 3;
	 *
	 * _.keys(new Foo);
	 * // => ['a', 'b'] (iteration order is not guaranteed)
	 *
	 * _.keys('hi');
	 * // => ['0', '1']
	 */
	function keys(object) {
	  return isArrayLike(object) ? arrayLikeKeys(object) : baseKeys(object);
	}

	keys_1 = keys;
	return keys_1;
}

var _getAllKeys;
var hasRequired_getAllKeys;

function require_getAllKeys () {
	if (hasRequired_getAllKeys) return _getAllKeys;
	hasRequired_getAllKeys = 1;
	var baseGetAllKeys = require_baseGetAllKeys(),
	    getSymbols = require_getSymbols(),
	    keys = requireKeys();

	/**
	 * Creates an array of own enumerable property names and symbols of `object`.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @returns {Array} Returns the array of property names and symbols.
	 */
	function getAllKeys(object) {
	  return baseGetAllKeys(object, keys, getSymbols);
	}

	_getAllKeys = getAllKeys;
	return _getAllKeys;
}

var _equalObjects;
var hasRequired_equalObjects;

function require_equalObjects () {
	if (hasRequired_equalObjects) return _equalObjects;
	hasRequired_equalObjects = 1;
	var getAllKeys = require_getAllKeys();

	/** Used to compose bitmasks for value comparisons. */
	var COMPARE_PARTIAL_FLAG = 1;

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * A specialized version of `baseIsEqualDeep` for objects with support for
	 * partial deep comparisons.
	 *
	 * @private
	 * @param {Object} object The object to compare.
	 * @param {Object} other The other object to compare.
	 * @param {number} bitmask The bitmask flags. See `baseIsEqual` for more details.
	 * @param {Function} customizer The function to customize comparisons.
	 * @param {Function} equalFunc The function to determine equivalents of values.
	 * @param {Object} stack Tracks traversed `object` and `other` objects.
	 * @returns {boolean} Returns `true` if the objects are equivalent, else `false`.
	 */
	function equalObjects(object, other, bitmask, customizer, equalFunc, stack) {
	  var isPartial = bitmask & COMPARE_PARTIAL_FLAG,
	      objProps = getAllKeys(object),
	      objLength = objProps.length,
	      othProps = getAllKeys(other),
	      othLength = othProps.length;

	  if (objLength != othLength && !isPartial) {
	    return false;
	  }
	  var index = objLength;
	  while (index--) {
	    var key = objProps[index];
	    if (!(isPartial ? key in other : hasOwnProperty.call(other, key))) {
	      return false;
	    }
	  }
	  // Check that cyclic values are equal.
	  var objStacked = stack.get(object);
	  var othStacked = stack.get(other);
	  if (objStacked && othStacked) {
	    return objStacked == other && othStacked == object;
	  }
	  var result = true;
	  stack.set(object, other);
	  stack.set(other, object);

	  var skipCtor = isPartial;
	  while (++index < objLength) {
	    key = objProps[index];
	    var objValue = object[key],
	        othValue = other[key];

	    if (customizer) {
	      var compared = isPartial
	        ? customizer(othValue, objValue, key, other, object, stack)
	        : customizer(objValue, othValue, key, object, other, stack);
	    }
	    // Recursively compare objects (susceptible to call stack limits).
	    if (!(compared === undefined
	          ? (objValue === othValue || equalFunc(objValue, othValue, bitmask, customizer, stack))
	          : compared
	        )) {
	      result = false;
	      break;
	    }
	    skipCtor || (skipCtor = key == 'constructor');
	  }
	  if (result && !skipCtor) {
	    var objCtor = object.constructor,
	        othCtor = other.constructor;

	    // Non `Object` object instances with different constructors are not equal.
	    if (objCtor != othCtor &&
	        ('constructor' in object && 'constructor' in other) &&
	        !(typeof objCtor == 'function' && objCtor instanceof objCtor &&
	          typeof othCtor == 'function' && othCtor instanceof othCtor)) {
	      result = false;
	    }
	  }
	  stack['delete'](object);
	  stack['delete'](other);
	  return result;
	}

	_equalObjects = equalObjects;
	return _equalObjects;
}

var _DataView;
var hasRequired_DataView;

function require_DataView () {
	if (hasRequired_DataView) return _DataView;
	hasRequired_DataView = 1;
	var getNative = require_getNative(),
	    root = require_root();

	/* Built-in method references that are verified to be native. */
	var DataView = getNative(root, 'DataView');

	_DataView = DataView;
	return _DataView;
}

var _Promise;
var hasRequired_Promise;

function require_Promise () {
	if (hasRequired_Promise) return _Promise;
	hasRequired_Promise = 1;
	var getNative = require_getNative(),
	    root = require_root();

	/* Built-in method references that are verified to be native. */
	var Promise = getNative(root, 'Promise');

	_Promise = Promise;
	return _Promise;
}

var _WeakMap;
var hasRequired_WeakMap;

function require_WeakMap () {
	if (hasRequired_WeakMap) return _WeakMap;
	hasRequired_WeakMap = 1;
	var getNative = require_getNative(),
	    root = require_root();

	/* Built-in method references that are verified to be native. */
	var WeakMap = getNative(root, 'WeakMap');

	_WeakMap = WeakMap;
	return _WeakMap;
}

var _getTag;
var hasRequired_getTag;

function require_getTag () {
	if (hasRequired_getTag) return _getTag;
	hasRequired_getTag = 1;
	var DataView = require_DataView(),
	    Map = require_Map(),
	    Promise = require_Promise(),
	    Set = require_Set(),
	    WeakMap = require_WeakMap(),
	    baseGetTag = require_baseGetTag(),
	    toSource = require_toSource();

	/** `Object#toString` result references. */
	var mapTag = '[object Map]',
	    objectTag = '[object Object]',
	    promiseTag = '[object Promise]',
	    setTag = '[object Set]',
	    weakMapTag = '[object WeakMap]';

	var dataViewTag = '[object DataView]';

	/** Used to detect maps, sets, and weakmaps. */
	var dataViewCtorString = toSource(DataView),
	    mapCtorString = toSource(Map),
	    promiseCtorString = toSource(Promise),
	    setCtorString = toSource(Set),
	    weakMapCtorString = toSource(WeakMap);

	/**
	 * Gets the `toStringTag` of `value`.
	 *
	 * @private
	 * @param {*} value The value to query.
	 * @returns {string} Returns the `toStringTag`.
	 */
	var getTag = baseGetTag;

	// Fallback for data views, maps, sets, and weak maps in IE 11 and promises in Node.js < 6.
	if ((DataView && getTag(new DataView(new ArrayBuffer(1))) != dataViewTag) ||
	    (Map && getTag(new Map) != mapTag) ||
	    (Promise && getTag(Promise.resolve()) != promiseTag) ||
	    (Set && getTag(new Set) != setTag) ||
	    (WeakMap && getTag(new WeakMap) != weakMapTag)) {
	  getTag = function(value) {
	    var result = baseGetTag(value),
	        Ctor = result == objectTag ? value.constructor : undefined,
	        ctorString = Ctor ? toSource(Ctor) : '';

	    if (ctorString) {
	      switch (ctorString) {
	        case dataViewCtorString: return dataViewTag;
	        case mapCtorString: return mapTag;
	        case promiseCtorString: return promiseTag;
	        case setCtorString: return setTag;
	        case weakMapCtorString: return weakMapTag;
	      }
	    }
	    return result;
	  };
	}

	_getTag = getTag;
	return _getTag;
}

var _baseIsEqualDeep;
var hasRequired_baseIsEqualDeep;

function require_baseIsEqualDeep () {
	if (hasRequired_baseIsEqualDeep) return _baseIsEqualDeep;
	hasRequired_baseIsEqualDeep = 1;
	var Stack = require_Stack(),
	    equalArrays = require_equalArrays(),
	    equalByTag = require_equalByTag(),
	    equalObjects = require_equalObjects(),
	    getTag = require_getTag(),
	    isArray = requireIsArray(),
	    isBuffer = requireIsBuffer(),
	    isTypedArray = requireIsTypedArray();

	/** Used to compose bitmasks for value comparisons. */
	var COMPARE_PARTIAL_FLAG = 1;

	/** `Object#toString` result references. */
	var argsTag = '[object Arguments]',
	    arrayTag = '[object Array]',
	    objectTag = '[object Object]';

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * A specialized version of `baseIsEqual` for arrays and objects which performs
	 * deep comparisons and tracks traversed objects enabling objects with circular
	 * references to be compared.
	 *
	 * @private
	 * @param {Object} object The object to compare.
	 * @param {Object} other The other object to compare.
	 * @param {number} bitmask The bitmask flags. See `baseIsEqual` for more details.
	 * @param {Function} customizer The function to customize comparisons.
	 * @param {Function} equalFunc The function to determine equivalents of values.
	 * @param {Object} [stack] Tracks traversed `object` and `other` objects.
	 * @returns {boolean} Returns `true` if the objects are equivalent, else `false`.
	 */
	function baseIsEqualDeep(object, other, bitmask, customizer, equalFunc, stack) {
	  var objIsArr = isArray(object),
	      othIsArr = isArray(other),
	      objTag = objIsArr ? arrayTag : getTag(object),
	      othTag = othIsArr ? arrayTag : getTag(other);

	  objTag = objTag == argsTag ? objectTag : objTag;
	  othTag = othTag == argsTag ? objectTag : othTag;

	  var objIsObj = objTag == objectTag,
	      othIsObj = othTag == objectTag,
	      isSameTag = objTag == othTag;

	  if (isSameTag && isBuffer(object)) {
	    if (!isBuffer(other)) {
	      return false;
	    }
	    objIsArr = true;
	    objIsObj = false;
	  }
	  if (isSameTag && !objIsObj) {
	    stack || (stack = new Stack);
	    return (objIsArr || isTypedArray(object))
	      ? equalArrays(object, other, bitmask, customizer, equalFunc, stack)
	      : equalByTag(object, other, objTag, bitmask, customizer, equalFunc, stack);
	  }
	  if (!(bitmask & COMPARE_PARTIAL_FLAG)) {
	    var objIsWrapped = objIsObj && hasOwnProperty.call(object, '__wrapped__'),
	        othIsWrapped = othIsObj && hasOwnProperty.call(other, '__wrapped__');

	    if (objIsWrapped || othIsWrapped) {
	      var objUnwrapped = objIsWrapped ? object.value() : object,
	          othUnwrapped = othIsWrapped ? other.value() : other;

	      stack || (stack = new Stack);
	      return equalFunc(objUnwrapped, othUnwrapped, bitmask, customizer, stack);
	    }
	  }
	  if (!isSameTag) {
	    return false;
	  }
	  stack || (stack = new Stack);
	  return equalObjects(object, other, bitmask, customizer, equalFunc, stack);
	}

	_baseIsEqualDeep = baseIsEqualDeep;
	return _baseIsEqualDeep;
}

var _baseIsEqual;
var hasRequired_baseIsEqual;

function require_baseIsEqual () {
	if (hasRequired_baseIsEqual) return _baseIsEqual;
	hasRequired_baseIsEqual = 1;
	var baseIsEqualDeep = require_baseIsEqualDeep(),
	    isObjectLike = requireIsObjectLike();

	/**
	 * The base implementation of `_.isEqual` which supports partial comparisons
	 * and tracks traversed objects.
	 *
	 * @private
	 * @param {*} value The value to compare.
	 * @param {*} other The other value to compare.
	 * @param {boolean} bitmask The bitmask flags.
	 *  1 - Unordered comparison
	 *  2 - Partial comparison
	 * @param {Function} [customizer] The function to customize comparisons.
	 * @param {Object} [stack] Tracks traversed `value` and `other` objects.
	 * @returns {boolean} Returns `true` if the values are equivalent, else `false`.
	 */
	function baseIsEqual(value, other, bitmask, customizer, stack) {
	  if (value === other) {
	    return true;
	  }
	  if (value == null || other == null || (!isObjectLike(value) && !isObjectLike(other))) {
	    return value !== value && other !== other;
	  }
	  return baseIsEqualDeep(value, other, bitmask, customizer, baseIsEqual, stack);
	}

	_baseIsEqual = baseIsEqual;
	return _baseIsEqual;
}

var _baseIsMatch;
var hasRequired_baseIsMatch;

function require_baseIsMatch () {
	if (hasRequired_baseIsMatch) return _baseIsMatch;
	hasRequired_baseIsMatch = 1;
	var Stack = require_Stack(),
	    baseIsEqual = require_baseIsEqual();

	/** Used to compose bitmasks for value comparisons. */
	var COMPARE_PARTIAL_FLAG = 1,
	    COMPARE_UNORDERED_FLAG = 2;

	/**
	 * The base implementation of `_.isMatch` without support for iteratee shorthands.
	 *
	 * @private
	 * @param {Object} object The object to inspect.
	 * @param {Object} source The object of property values to match.
	 * @param {Array} matchData The property names, values, and compare flags to match.
	 * @param {Function} [customizer] The function to customize comparisons.
	 * @returns {boolean} Returns `true` if `object` is a match, else `false`.
	 */
	function baseIsMatch(object, source, matchData, customizer) {
	  var index = matchData.length,
	      length = index,
	      noCustomizer = !customizer;

	  if (object == null) {
	    return !length;
	  }
	  object = Object(object);
	  while (index--) {
	    var data = matchData[index];
	    if ((noCustomizer && data[2])
	          ? data[1] !== object[data[0]]
	          : !(data[0] in object)
	        ) {
	      return false;
	    }
	  }
	  while (++index < length) {
	    data = matchData[index];
	    var key = data[0],
	        objValue = object[key],
	        srcValue = data[1];

	    if (noCustomizer && data[2]) {
	      if (objValue === undefined && !(key in object)) {
	        return false;
	      }
	    } else {
	      var stack = new Stack;
	      if (customizer) {
	        var result = customizer(objValue, srcValue, key, object, source, stack);
	      }
	      if (!(result === undefined
	            ? baseIsEqual(srcValue, objValue, COMPARE_PARTIAL_FLAG | COMPARE_UNORDERED_FLAG, customizer, stack)
	            : result
	          )) {
	        return false;
	      }
	    }
	  }
	  return true;
	}

	_baseIsMatch = baseIsMatch;
	return _baseIsMatch;
}

var _isStrictComparable;
var hasRequired_isStrictComparable;

function require_isStrictComparable () {
	if (hasRequired_isStrictComparable) return _isStrictComparable;
	hasRequired_isStrictComparable = 1;
	var isObject = requireIsObject();

	/**
	 * Checks if `value` is suitable for strict equality comparisons, i.e. `===`.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` if suitable for strict
	 *  equality comparisons, else `false`.
	 */
	function isStrictComparable(value) {
	  return value === value && !isObject(value);
	}

	_isStrictComparable = isStrictComparable;
	return _isStrictComparable;
}

var _getMatchData;
var hasRequired_getMatchData;

function require_getMatchData () {
	if (hasRequired_getMatchData) return _getMatchData;
	hasRequired_getMatchData = 1;
	var isStrictComparable = require_isStrictComparable(),
	    keys = requireKeys();

	/**
	 * Gets the property names, values, and compare flags of `object`.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @returns {Array} Returns the match data of `object`.
	 */
	function getMatchData(object) {
	  var result = keys(object),
	      length = result.length;

	  while (length--) {
	    var key = result[length],
	        value = object[key];

	    result[length] = [key, value, isStrictComparable(value)];
	  }
	  return result;
	}

	_getMatchData = getMatchData;
	return _getMatchData;
}

/**
 * A specialized version of `matchesProperty` for source values suitable
 * for strict equality comparisons, i.e. `===`.
 *
 * @private
 * @param {string} key The key of the property to get.
 * @param {*} srcValue The value to match.
 * @returns {Function} Returns the new spec function.
 */

var _matchesStrictComparable;
var hasRequired_matchesStrictComparable;

function require_matchesStrictComparable () {
	if (hasRequired_matchesStrictComparable) return _matchesStrictComparable;
	hasRequired_matchesStrictComparable = 1;
	function matchesStrictComparable(key, srcValue) {
	  return function(object) {
	    if (object == null) {
	      return false;
	    }
	    return object[key] === srcValue &&
	      (srcValue !== undefined || (key in Object(object)));
	  };
	}

	_matchesStrictComparable = matchesStrictComparable;
	return _matchesStrictComparable;
}

var _baseMatches;
var hasRequired_baseMatches;

function require_baseMatches () {
	if (hasRequired_baseMatches) return _baseMatches;
	hasRequired_baseMatches = 1;
	var baseIsMatch = require_baseIsMatch(),
	    getMatchData = require_getMatchData(),
	    matchesStrictComparable = require_matchesStrictComparable();

	/**
	 * The base implementation of `_.matches` which doesn't clone `source`.
	 *
	 * @private
	 * @param {Object} source The object of property values to match.
	 * @returns {Function} Returns the new spec function.
	 */
	function baseMatches(source) {
	  var matchData = getMatchData(source);
	  if (matchData.length == 1 && matchData[0][2]) {
	    return matchesStrictComparable(matchData[0][0], matchData[0][1]);
	  }
	  return function(object) {
	    return object === source || baseIsMatch(object, source, matchData);
	  };
	}

	_baseMatches = baseMatches;
	return _baseMatches;
}

/**
 * The base implementation of `_.hasIn` without support for deep paths.
 *
 * @private
 * @param {Object} [object] The object to query.
 * @param {Array|string} key The key to check.
 * @returns {boolean} Returns `true` if `key` exists, else `false`.
 */

var _baseHasIn;
var hasRequired_baseHasIn;

function require_baseHasIn () {
	if (hasRequired_baseHasIn) return _baseHasIn;
	hasRequired_baseHasIn = 1;
	function baseHasIn(object, key) {
	  return object != null && key in Object(object);
	}

	_baseHasIn = baseHasIn;
	return _baseHasIn;
}

var _hasPath;
var hasRequired_hasPath;

function require_hasPath () {
	if (hasRequired_hasPath) return _hasPath;
	hasRequired_hasPath = 1;
	var castPath = require_castPath(),
	    isArguments = requireIsArguments(),
	    isArray = requireIsArray(),
	    isIndex = require_isIndex(),
	    isLength = requireIsLength(),
	    toKey = require_toKey();

	/**
	 * Checks if `path` exists on `object`.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @param {Array|string} path The path to check.
	 * @param {Function} hasFunc The function to check properties.
	 * @returns {boolean} Returns `true` if `path` exists, else `false`.
	 */
	function hasPath(object, path, hasFunc) {
	  path = castPath(path, object);

	  var index = -1,
	      length = path.length,
	      result = false;

	  while (++index < length) {
	    var key = toKey(path[index]);
	    if (!(result = object != null && hasFunc(object, key))) {
	      break;
	    }
	    object = object[key];
	  }
	  if (result || ++index != length) {
	    return result;
	  }
	  length = object == null ? 0 : object.length;
	  return !!length && isLength(length) && isIndex(key, length) &&
	    (isArray(object) || isArguments(object));
	}

	_hasPath = hasPath;
	return _hasPath;
}

var hasIn_1;
var hasRequiredHasIn;

function requireHasIn () {
	if (hasRequiredHasIn) return hasIn_1;
	hasRequiredHasIn = 1;
	var baseHasIn = require_baseHasIn(),
	    hasPath = require_hasPath();

	/**
	 * Checks if `path` is a direct or inherited property of `object`.
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Object
	 * @param {Object} object The object to query.
	 * @param {Array|string} path The path to check.
	 * @returns {boolean} Returns `true` if `path` exists, else `false`.
	 * @example
	 *
	 * var object = _.create({ 'a': _.create({ 'b': 2 }) });
	 *
	 * _.hasIn(object, 'a');
	 * // => true
	 *
	 * _.hasIn(object, 'a.b');
	 * // => true
	 *
	 * _.hasIn(object, ['a', 'b']);
	 * // => true
	 *
	 * _.hasIn(object, 'b');
	 * // => false
	 */
	function hasIn(object, path) {
	  return object != null && hasPath(object, path, baseHasIn);
	}

	hasIn_1 = hasIn;
	return hasIn_1;
}

var _baseMatchesProperty;
var hasRequired_baseMatchesProperty;

function require_baseMatchesProperty () {
	if (hasRequired_baseMatchesProperty) return _baseMatchesProperty;
	hasRequired_baseMatchesProperty = 1;
	var baseIsEqual = require_baseIsEqual(),
	    get = requireGet(),
	    hasIn = requireHasIn(),
	    isKey = require_isKey(),
	    isStrictComparable = require_isStrictComparable(),
	    matchesStrictComparable = require_matchesStrictComparable(),
	    toKey = require_toKey();

	/** Used to compose bitmasks for value comparisons. */
	var COMPARE_PARTIAL_FLAG = 1,
	    COMPARE_UNORDERED_FLAG = 2;

	/**
	 * The base implementation of `_.matchesProperty` which doesn't clone `srcValue`.
	 *
	 * @private
	 * @param {string} path The path of the property to get.
	 * @param {*} srcValue The value to match.
	 * @returns {Function} Returns the new spec function.
	 */
	function baseMatchesProperty(path, srcValue) {
	  if (isKey(path) && isStrictComparable(srcValue)) {
	    return matchesStrictComparable(toKey(path), srcValue);
	  }
	  return function(object) {
	    var objValue = get(object, path);
	    return (objValue === undefined && objValue === srcValue)
	      ? hasIn(object, path)
	      : baseIsEqual(srcValue, objValue, COMPARE_PARTIAL_FLAG | COMPARE_UNORDERED_FLAG);
	  };
	}

	_baseMatchesProperty = baseMatchesProperty;
	return _baseMatchesProperty;
}

/**
 * The base implementation of `_.property` without support for deep paths.
 *
 * @private
 * @param {string} key The key of the property to get.
 * @returns {Function} Returns the new accessor function.
 */

var _baseProperty;
var hasRequired_baseProperty;

function require_baseProperty () {
	if (hasRequired_baseProperty) return _baseProperty;
	hasRequired_baseProperty = 1;
	function baseProperty(key) {
	  return function(object) {
	    return object == null ? undefined : object[key];
	  };
	}

	_baseProperty = baseProperty;
	return _baseProperty;
}

var _basePropertyDeep;
var hasRequired_basePropertyDeep;

function require_basePropertyDeep () {
	if (hasRequired_basePropertyDeep) return _basePropertyDeep;
	hasRequired_basePropertyDeep = 1;
	var baseGet = require_baseGet();

	/**
	 * A specialized version of `baseProperty` which supports deep paths.
	 *
	 * @private
	 * @param {Array|string} path The path of the property to get.
	 * @returns {Function} Returns the new accessor function.
	 */
	function basePropertyDeep(path) {
	  return function(object) {
	    return baseGet(object, path);
	  };
	}

	_basePropertyDeep = basePropertyDeep;
	return _basePropertyDeep;
}

var property_1;
var hasRequiredProperty;

function requireProperty () {
	if (hasRequiredProperty) return property_1;
	hasRequiredProperty = 1;
	var baseProperty = require_baseProperty(),
	    basePropertyDeep = require_basePropertyDeep(),
	    isKey = require_isKey(),
	    toKey = require_toKey();

	/**
	 * Creates a function that returns the value at `path` of a given object.
	 *
	 * @static
	 * @memberOf _
	 * @since 2.4.0
	 * @category Util
	 * @param {Array|string} path The path of the property to get.
	 * @returns {Function} Returns the new accessor function.
	 * @example
	 *
	 * var objects = [
	 *   { 'a': { 'b': 2 } },
	 *   { 'a': { 'b': 1 } }
	 * ];
	 *
	 * _.map(objects, _.property('a.b'));
	 * // => [2, 1]
	 *
	 * _.map(_.sortBy(objects, _.property(['a', 'b'])), 'a.b');
	 * // => [1, 2]
	 */
	function property(path) {
	  return isKey(path) ? baseProperty(toKey(path)) : basePropertyDeep(path);
	}

	property_1 = property;
	return property_1;
}

var _baseIteratee;
var hasRequired_baseIteratee;

function require_baseIteratee () {
	if (hasRequired_baseIteratee) return _baseIteratee;
	hasRequired_baseIteratee = 1;
	var baseMatches = require_baseMatches(),
	    baseMatchesProperty = require_baseMatchesProperty(),
	    identity = requireIdentity(),
	    isArray = requireIsArray(),
	    property = requireProperty();

	/**
	 * The base implementation of `_.iteratee`.
	 *
	 * @private
	 * @param {*} [value=_.identity] The value to convert to an iteratee.
	 * @returns {Function} Returns the iteratee.
	 */
	function baseIteratee(value) {
	  // Don't store the `typeof` result in a variable to avoid a JIT bug in Safari 9.
	  // See https://bugs.webkit.org/show_bug.cgi?id=156034 for more details.
	  if (typeof value == 'function') {
	    return value;
	  }
	  if (value == null) {
	    return identity;
	  }
	  if (typeof value == 'object') {
	    return isArray(value)
	      ? baseMatchesProperty(value[0], value[1])
	      : baseMatches(value);
	  }
	  return property(value);
	}

	_baseIteratee = baseIteratee;
	return _baseIteratee;
}

var _createFind;
var hasRequired_createFind;

function require_createFind () {
	if (hasRequired_createFind) return _createFind;
	hasRequired_createFind = 1;
	var baseIteratee = require_baseIteratee(),
	    isArrayLike = requireIsArrayLike(),
	    keys = requireKeys();

	/**
	 * Creates a `_.find` or `_.findLast` function.
	 *
	 * @private
	 * @param {Function} findIndexFunc The function to find the collection index.
	 * @returns {Function} Returns the new find function.
	 */
	function createFind(findIndexFunc) {
	  return function(collection, predicate, fromIndex) {
	    var iterable = Object(collection);
	    if (!isArrayLike(collection)) {
	      var iteratee = baseIteratee(predicate, 3);
	      collection = keys(collection);
	      predicate = function(key) { return iteratee(iterable[key], key, iterable); };
	    }
	    var index = findIndexFunc(collection, predicate, fromIndex);
	    return index > -1 ? iterable[iteratee ? collection[index] : index] : undefined;
	  };
	}

	_createFind = createFind;
	return _createFind;
}

var toInteger_1;
var hasRequiredToInteger;

function requireToInteger () {
	if (hasRequiredToInteger) return toInteger_1;
	hasRequiredToInteger = 1;
	var toFinite = requireToFinite();

	/**
	 * Converts `value` to an integer.
	 *
	 * **Note:** This method is loosely based on
	 * [`ToInteger`](http://www.ecma-international.org/ecma-262/7.0/#sec-tointeger).
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Lang
	 * @param {*} value The value to convert.
	 * @returns {number} Returns the converted integer.
	 * @example
	 *
	 * _.toInteger(3.2);
	 * // => 3
	 *
	 * _.toInteger(Number.MIN_VALUE);
	 * // => 0
	 *
	 * _.toInteger(Infinity);
	 * // => 1.7976931348623157e+308
	 *
	 * _.toInteger('3.2');
	 * // => 3
	 */
	function toInteger(value) {
	  var result = toFinite(value),
	      remainder = result % 1;

	  return result === result ? (remainder ? result - remainder : result) : 0;
	}

	toInteger_1 = toInteger;
	return toInteger_1;
}

var findIndex_1;
var hasRequiredFindIndex;

function requireFindIndex () {
	if (hasRequiredFindIndex) return findIndex_1;
	hasRequiredFindIndex = 1;
	var baseFindIndex = require_baseFindIndex(),
	    baseIteratee = require_baseIteratee(),
	    toInteger = requireToInteger();

	/* Built-in method references for those with the same name as other `lodash` methods. */
	var nativeMax = Math.max;

	/**
	 * This method is like `_.find` except that it returns the index of the first
	 * element `predicate` returns truthy for instead of the element itself.
	 *
	 * @static
	 * @memberOf _
	 * @since 1.1.0
	 * @category Array
	 * @param {Array} array The array to inspect.
	 * @param {Function} [predicate=_.identity] The function invoked per iteration.
	 * @param {number} [fromIndex=0] The index to search from.
	 * @returns {number} Returns the index of the found element, else `-1`.
	 * @example
	 *
	 * var users = [
	 *   { 'user': 'barney',  'active': false },
	 *   { 'user': 'fred',    'active': false },
	 *   { 'user': 'pebbles', 'active': true }
	 * ];
	 *
	 * _.findIndex(users, function(o) { return o.user == 'barney'; });
	 * // => 0
	 *
	 * // The `_.matches` iteratee shorthand.
	 * _.findIndex(users, { 'user': 'fred', 'active': false });
	 * // => 1
	 *
	 * // The `_.matchesProperty` iteratee shorthand.
	 * _.findIndex(users, ['active', false]);
	 * // => 0
	 *
	 * // The `_.property` iteratee shorthand.
	 * _.findIndex(users, 'active');
	 * // => 2
	 */
	function findIndex(array, predicate, fromIndex) {
	  var length = array == null ? 0 : array.length;
	  if (!length) {
	    return -1;
	  }
	  var index = fromIndex == null ? 0 : toInteger(fromIndex);
	  if (index < 0) {
	    index = nativeMax(length + index, 0);
	  }
	  return baseFindIndex(array, baseIteratee(predicate, 3), index);
	}

	findIndex_1 = findIndex;
	return findIndex_1;
}

var find_1;
var hasRequiredFind;

function requireFind () {
	if (hasRequiredFind) return find_1;
	hasRequiredFind = 1;
	var createFind = require_createFind(),
	    findIndex = requireFindIndex();

	/**
	 * Iterates over elements of `collection`, returning the first element
	 * `predicate` returns truthy for. The predicate is invoked with three
	 * arguments: (value, index|key, collection).
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Collection
	 * @param {Array|Object} collection The collection to inspect.
	 * @param {Function} [predicate=_.identity] The function invoked per iteration.
	 * @param {number} [fromIndex=0] The index to search from.
	 * @returns {*} Returns the matched element, else `undefined`.
	 * @example
	 *
	 * var users = [
	 *   { 'user': 'barney',  'age': 36, 'active': true },
	 *   { 'user': 'fred',    'age': 40, 'active': false },
	 *   { 'user': 'pebbles', 'age': 1,  'active': true }
	 * ];
	 *
	 * _.find(users, function(o) { return o.age < 40; });
	 * // => object for 'barney'
	 *
	 * // The `_.matches` iteratee shorthand.
	 * _.find(users, { 'age': 1, 'active': true });
	 * // => object for 'pebbles'
	 *
	 * // The `_.matchesProperty` iteratee shorthand.
	 * _.find(users, ['active', false]);
	 * // => object for 'fred'
	 *
	 * // The `_.property` iteratee shorthand.
	 * _.find(users, 'active');
	 * // => object for 'barney'
	 */
	var find = createFind(findIndex);

	find_1 = find;
	return find_1;
}

var findExports = requireFind();
var find = /*@__PURE__*/getDefaultExportFromCjs(findExports);

// import first from 'lodash/first'
// import last from 'lodash/last'

var aggregationsRegister = {};
function registerAggregation(name, fun) {
  aggregationsRegister[name] = fun;
}
function unregisterAggregation(name) {
  delete aggregationsRegister[name];
}
function getAggregatorNames() {
  return Object.keys(aggregationsRegister);
}
function getAggregator(aggregatorExpression) {
  if (isFunction(aggregatorExpression)) {
    return aggregatorExpression;
  }
  if (isString(aggregatorExpression)) {
    if (aggregationsRegister[aggregatorExpression]) {
      return aggregationsRegister[aggregatorExpression];
    } else {
      throw new RawGraphsError("Aggregator \"" + aggregatorExpression + "\" is is not registered in RawGraphs.");
    }
  }
}
function getAggregatorArray(aggregator, length) {
  return function (items) {
    return range(length).map(function (idx) {
      var aggregatorExpression = Array.isArray(aggregator) ? get(aggregator, idx, aggregator[0]) : aggregator;
      var aggr = getAggregator(aggregatorExpression);
      return aggr(items.map(function (i) {
        return i[idx];
      }));
    });
  };
}

// Aggregators available in RAW
// general purpose
registerAggregation("count", function (items) {
  return items.length;
});
registerAggregation("countDistinct", function (items) {
  return uniq(items).length;
});
// #TODO understand if we must add these
// registerAggregation("last", last)
// registerAggregation("first", first)

// numbers
registerAggregation("mean", mean);
registerAggregation("max", max);
registerAggregation("min", min);
registerAggregation("sum", sum);
registerAggregation("median", d3Array.median);

//string
var commaSeparated = function commaSeparated(items) {
  return items.join(",");
};
// #TODO understand if we must add these
// const tabSeparated = items => items.join("\t")
// const newLineSeparated = items => items.join("\n")
// const itemsList = items => items
// const itemsUniq = items => uniq(items)

registerAggregation("csv", commaSeparated);
registerAggregation("csvDistinct", function (items) {
  return commaSeparated(uniq(items));
});
// #TODO understand if we must add these
// registerAggregation("commaSeparated", commaSeparated)
// registerAggregation("tsv", tabSeparated)
// registerAggregation("tsvDistinct", items => tabSeparated(uniq(items)))
// registerAggregation("tabSeparated", tabSeparated)
// registerAggregation("newLineSeparated", newLineSeparated)
// registerAggregation("list", itemsList)
// registerAggregation("distinct", itemsUniq)

function getDefaultDimensionAggregation(dimension, dataType) {
  if (!dimension.aggregation) {
    throw new RawGraphsError("Dimension " + dimension.id + " is not aggregable");
  }
  var names = getAggregatorNames();
  var typeName = getTypeName(dataType);
  var defaultAggregation = get(dimension, "aggregationDefault");

  //#TODO check that default aggregation exists in registered ones
  if (defaultAggregation) {
    if (isPlainObject(defaultAggregation)) {
      return get(defaultAggregation, typeName, names[0]);
    } else {
      return defaultAggregation;
    }
  }
  return names[0];
}
function getDimensionAggregator(dimensionId, mapping, dataTypes, dimensions) {
  var dimension = find(dimensions, function (x) {
    return x.id === dimensionId;
  });
  var mappingValue = get(mapping[dimensionId], "value", dimension.multiple ? [] : undefined);

  //#TODO: this is done to return function returning a scalar in any case
  // works well with undefined "size" dimensions (See matrix plot at rawgraphs-charts at commit 04013f633e32f4c630a5db2b855c6cf270b3af03),
  // but this needs investigation
  if (!dimension.multiple && !mappingValue) {
    return function () {
      return 1;
    };
  }
  function getSingleDim(dimension, columnName, index) {
    var dataType = get(dataTypes, columnName);
    var defaultAggregation = getDefaultDimensionAggregation(dimension, dataType);
    var aggregation = get(mapping[dimension.id], "config.aggregation", defaultAggregation);
    if (index !== undefined) {
      aggregation = aggregation[index];
    }
    var aggregator = getAggregator(aggregation);
    return aggregator;
  }
  if (Array.isArray(mappingValue)) {
    var out = mappingValue.map(function (columnName, i) {
      return getSingleDim(dimension, columnName, i);
    });
    return out;
  } else {
    return getSingleDim(dimension, mappingValue);
  }
}

var _baseDifference;
var hasRequired_baseDifference;

function require_baseDifference () {
	if (hasRequired_baseDifference) return _baseDifference;
	hasRequired_baseDifference = 1;
	var SetCache = require_SetCache(),
	    arrayIncludes = require_arrayIncludes(),
	    arrayIncludesWith = require_arrayIncludesWith(),
	    arrayMap = require_arrayMap(),
	    baseUnary = require_baseUnary(),
	    cacheHas = require_cacheHas();

	/** Used as the size to enable large array optimizations. */
	var LARGE_ARRAY_SIZE = 200;

	/**
	 * The base implementation of methods like `_.difference` without support
	 * for excluding multiple arrays or iteratee shorthands.
	 *
	 * @private
	 * @param {Array} array The array to inspect.
	 * @param {Array} values The values to exclude.
	 * @param {Function} [iteratee] The iteratee invoked per element.
	 * @param {Function} [comparator] The comparator invoked per element.
	 * @returns {Array} Returns the new array of filtered values.
	 */
	function baseDifference(array, values, iteratee, comparator) {
	  var index = -1,
	      includes = arrayIncludes,
	      isCommon = true,
	      length = array.length,
	      result = [],
	      valuesLength = values.length;

	  if (!length) {
	    return result;
	  }
	  if (iteratee) {
	    values = arrayMap(values, baseUnary(iteratee));
	  }
	  if (comparator) {
	    includes = arrayIncludesWith;
	    isCommon = false;
	  }
	  else if (values.length >= LARGE_ARRAY_SIZE) {
	    includes = cacheHas;
	    isCommon = false;
	    values = new SetCache(values);
	  }
	  outer:
	  while (++index < length) {
	    var value = array[index],
	        computed = iteratee == null ? value : iteratee(value);

	    value = (comparator || value !== 0) ? value : 0;
	    if (isCommon && computed === computed) {
	      var valuesIndex = valuesLength;
	      while (valuesIndex--) {
	        if (values[valuesIndex] === computed) {
	          continue outer;
	        }
	      }
	      result.push(value);
	    }
	    else if (!includes(values, computed, comparator)) {
	      result.push(value);
	    }
	  }
	  return result;
	}

	_baseDifference = baseDifference;
	return _baseDifference;
}

var _isFlattenable;
var hasRequired_isFlattenable;

function require_isFlattenable () {
	if (hasRequired_isFlattenable) return _isFlattenable;
	hasRequired_isFlattenable = 1;
	var Symbol = require_Symbol(),
	    isArguments = requireIsArguments(),
	    isArray = requireIsArray();

	/** Built-in value references. */
	var spreadableSymbol = Symbol ? Symbol.isConcatSpreadable : undefined;

	/**
	 * Checks if `value` is a flattenable `arguments` object or array.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is flattenable, else `false`.
	 */
	function isFlattenable(value) {
	  return isArray(value) || isArguments(value) ||
	    !!(spreadableSymbol && value && value[spreadableSymbol]);
	}

	_isFlattenable = isFlattenable;
	return _isFlattenable;
}

var _baseFlatten;
var hasRequired_baseFlatten;

function require_baseFlatten () {
	if (hasRequired_baseFlatten) return _baseFlatten;
	hasRequired_baseFlatten = 1;
	var arrayPush = require_arrayPush(),
	    isFlattenable = require_isFlattenable();

	/**
	 * The base implementation of `_.flatten` with support for restricting flattening.
	 *
	 * @private
	 * @param {Array} array The array to flatten.
	 * @param {number} depth The maximum recursion depth.
	 * @param {boolean} [predicate=isFlattenable] The function invoked per iteration.
	 * @param {boolean} [isStrict] Restrict to values that pass `predicate` checks.
	 * @param {Array} [result=[]] The initial result value.
	 * @returns {Array} Returns the new flattened array.
	 */
	function baseFlatten(array, depth, predicate, isStrict, result) {
	  var index = -1,
	      length = array.length;

	  predicate || (predicate = isFlattenable);
	  result || (result = []);

	  while (++index < length) {
	    var value = array[index];
	    if (depth > 0 && predicate(value)) {
	      if (depth > 1) {
	        // Recursively flatten arrays (susceptible to call stack limits).
	        baseFlatten(value, depth - 1, predicate, isStrict, result);
	      } else {
	        arrayPush(result, value);
	      }
	    } else if (!isStrict) {
	      result[result.length] = value;
	    }
	  }
	  return result;
	}

	_baseFlatten = baseFlatten;
	return _baseFlatten;
}

/**
 * A faster alternative to `Function#apply`, this function invokes `func`
 * with the `this` binding of `thisArg` and the arguments of `args`.
 *
 * @private
 * @param {Function} func The function to invoke.
 * @param {*} thisArg The `this` binding of `func`.
 * @param {Array} args The arguments to invoke `func` with.
 * @returns {*} Returns the result of `func`.
 */

var _apply;
var hasRequired_apply;

function require_apply () {
	if (hasRequired_apply) return _apply;
	hasRequired_apply = 1;
	function apply(func, thisArg, args) {
	  switch (args.length) {
	    case 0: return func.call(thisArg);
	    case 1: return func.call(thisArg, args[0]);
	    case 2: return func.call(thisArg, args[0], args[1]);
	    case 3: return func.call(thisArg, args[0], args[1], args[2]);
	  }
	  return func.apply(thisArg, args);
	}

	_apply = apply;
	return _apply;
}

var _overRest;
var hasRequired_overRest;

function require_overRest () {
	if (hasRequired_overRest) return _overRest;
	hasRequired_overRest = 1;
	var apply = require_apply();

	/* Built-in method references for those with the same name as other `lodash` methods. */
	var nativeMax = Math.max;

	/**
	 * A specialized version of `baseRest` which transforms the rest array.
	 *
	 * @private
	 * @param {Function} func The function to apply a rest parameter to.
	 * @param {number} [start=func.length-1] The start position of the rest parameter.
	 * @param {Function} transform The rest array transform.
	 * @returns {Function} Returns the new function.
	 */
	function overRest(func, start, transform) {
	  start = nativeMax(start === undefined ? (func.length - 1) : start, 0);
	  return function() {
	    var args = arguments,
	        index = -1,
	        length = nativeMax(args.length - start, 0),
	        array = Array(length);

	    while (++index < length) {
	      array[index] = args[start + index];
	    }
	    index = -1;
	    var otherArgs = Array(start + 1);
	    while (++index < start) {
	      otherArgs[index] = args[index];
	    }
	    otherArgs[start] = transform(array);
	    return apply(func, this, otherArgs);
	  };
	}

	_overRest = overRest;
	return _overRest;
}

/**
 * Creates a function that returns `value`.
 *
 * @static
 * @memberOf _
 * @since 2.4.0
 * @category Util
 * @param {*} value The value to return from the new function.
 * @returns {Function} Returns the new constant function.
 * @example
 *
 * var objects = _.times(2, _.constant({ 'a': 1 }));
 *
 * console.log(objects);
 * // => [{ 'a': 1 }, { 'a': 1 }]
 *
 * console.log(objects[0] === objects[1]);
 * // => true
 */

var constant_1;
var hasRequiredConstant;

function requireConstant () {
	if (hasRequiredConstant) return constant_1;
	hasRequiredConstant = 1;
	function constant(value) {
	  return function() {
	    return value;
	  };
	}

	constant_1 = constant;
	return constant_1;
}

var _defineProperty;
var hasRequired_defineProperty;

function require_defineProperty () {
	if (hasRequired_defineProperty) return _defineProperty;
	hasRequired_defineProperty = 1;
	var getNative = require_getNative();

	var defineProperty = (function() {
	  try {
	    var func = getNative(Object, 'defineProperty');
	    func({}, '', {});
	    return func;
	  } catch (e) {}
	}());

	_defineProperty = defineProperty;
	return _defineProperty;
}

var _baseSetToString;
var hasRequired_baseSetToString;

function require_baseSetToString () {
	if (hasRequired_baseSetToString) return _baseSetToString;
	hasRequired_baseSetToString = 1;
	var constant = requireConstant(),
	    defineProperty = require_defineProperty(),
	    identity = requireIdentity();

	/**
	 * The base implementation of `setToString` without support for hot loop shorting.
	 *
	 * @private
	 * @param {Function} func The function to modify.
	 * @param {Function} string The `toString` result.
	 * @returns {Function} Returns `func`.
	 */
	var baseSetToString = !defineProperty ? identity : function(func, string) {
	  return defineProperty(func, 'toString', {
	    'configurable': true,
	    'enumerable': false,
	    'value': constant(string),
	    'writable': true
	  });
	};

	_baseSetToString = baseSetToString;
	return _baseSetToString;
}

/** Used to detect hot functions by number of calls within a span of milliseconds. */

var _shortOut;
var hasRequired_shortOut;

function require_shortOut () {
	if (hasRequired_shortOut) return _shortOut;
	hasRequired_shortOut = 1;
	var HOT_COUNT = 800,
	    HOT_SPAN = 16;

	/* Built-in method references for those with the same name as other `lodash` methods. */
	var nativeNow = Date.now;

	/**
	 * Creates a function that'll short out and invoke `identity` instead
	 * of `func` when it's called `HOT_COUNT` or more times in `HOT_SPAN`
	 * milliseconds.
	 *
	 * @private
	 * @param {Function} func The function to restrict.
	 * @returns {Function} Returns the new shortable function.
	 */
	function shortOut(func) {
	  var count = 0,
	      lastCalled = 0;

	  return function() {
	    var stamp = nativeNow(),
	        remaining = HOT_SPAN - (stamp - lastCalled);

	    lastCalled = stamp;
	    if (remaining > 0) {
	      if (++count >= HOT_COUNT) {
	        return arguments[0];
	      }
	    } else {
	      count = 0;
	    }
	    return func.apply(undefined, arguments);
	  };
	}

	_shortOut = shortOut;
	return _shortOut;
}

var _setToString;
var hasRequired_setToString;

function require_setToString () {
	if (hasRequired_setToString) return _setToString;
	hasRequired_setToString = 1;
	var baseSetToString = require_baseSetToString(),
	    shortOut = require_shortOut();

	/**
	 * Sets the `toString` method of `func` to return `string`.
	 *
	 * @private
	 * @param {Function} func The function to modify.
	 * @param {Function} string The `toString` result.
	 * @returns {Function} Returns `func`.
	 */
	var setToString = shortOut(baseSetToString);

	_setToString = setToString;
	return _setToString;
}

var _baseRest;
var hasRequired_baseRest;

function require_baseRest () {
	if (hasRequired_baseRest) return _baseRest;
	hasRequired_baseRest = 1;
	var identity = requireIdentity(),
	    overRest = require_overRest(),
	    setToString = require_setToString();

	/**
	 * The base implementation of `_.rest` which doesn't validate or coerce arguments.
	 *
	 * @private
	 * @param {Function} func The function to apply a rest parameter to.
	 * @param {number} [start=func.length-1] The start position of the rest parameter.
	 * @returns {Function} Returns the new function.
	 */
	function baseRest(func, start) {
	  return setToString(overRest(func, start, identity), func + '');
	}

	_baseRest = baseRest;
	return _baseRest;
}

var isArrayLikeObject_1;
var hasRequiredIsArrayLikeObject;

function requireIsArrayLikeObject () {
	if (hasRequiredIsArrayLikeObject) return isArrayLikeObject_1;
	hasRequiredIsArrayLikeObject = 1;
	var isArrayLike = requireIsArrayLike(),
	    isObjectLike = requireIsObjectLike();

	/**
	 * This method is like `_.isArrayLike` except that it also checks if `value`
	 * is an object.
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is an array-like object,
	 *  else `false`.
	 * @example
	 *
	 * _.isArrayLikeObject([1, 2, 3]);
	 * // => true
	 *
	 * _.isArrayLikeObject(document.body.children);
	 * // => true
	 *
	 * _.isArrayLikeObject('abc');
	 * // => false
	 *
	 * _.isArrayLikeObject(_.noop);
	 * // => false
	 */
	function isArrayLikeObject(value) {
	  return isObjectLike(value) && isArrayLike(value);
	}

	isArrayLikeObject_1 = isArrayLikeObject;
	return isArrayLikeObject_1;
}

var difference_1;
var hasRequiredDifference;

function requireDifference () {
	if (hasRequiredDifference) return difference_1;
	hasRequiredDifference = 1;
	var baseDifference = require_baseDifference(),
	    baseFlatten = require_baseFlatten(),
	    baseRest = require_baseRest(),
	    isArrayLikeObject = requireIsArrayLikeObject();

	/**
	 * Creates an array of `array` values not included in the other given arrays
	 * using [`SameValueZero`](http://ecma-international.org/ecma-262/7.0/#sec-samevaluezero)
	 * for equality comparisons. The order and references of result values are
	 * determined by the first array.
	 *
	 * **Note:** Unlike `_.pullAll`, this method returns a new array.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Array
	 * @param {Array} array The array to inspect.
	 * @param {...Array} [values] The values to exclude.
	 * @returns {Array} Returns the new array of filtered values.
	 * @see _.without, _.xor
	 * @example
	 *
	 * _.difference([2, 1], [2, 3]);
	 * // => [1]
	 */
	var difference = baseRest(function(array, values) {
	  return isArrayLikeObject(array)
	    ? baseDifference(array, baseFlatten(values, 1, isArrayLikeObject, true))
	    : [];
	});

	difference_1 = difference;
	return difference_1;
}

var differenceExports = requireDifference();
var difference = /*@__PURE__*/getDefaultExportFromCjs(differenceExports);

var _baseAssignValue;
var hasRequired_baseAssignValue;

function require_baseAssignValue () {
	if (hasRequired_baseAssignValue) return _baseAssignValue;
	hasRequired_baseAssignValue = 1;
	var defineProperty = require_defineProperty();

	/**
	 * The base implementation of `assignValue` and `assignMergeValue` without
	 * value checks.
	 *
	 * @private
	 * @param {Object} object The object to modify.
	 * @param {string} key The key of the property to assign.
	 * @param {*} value The value to assign.
	 */
	function baseAssignValue(object, key, value) {
	  if (key == '__proto__' && defineProperty) {
	    defineProperty(object, key, {
	      'configurable': true,
	      'enumerable': true,
	      'value': value,
	      'writable': true
	    });
	  } else {
	    object[key] = value;
	  }
	}

	_baseAssignValue = baseAssignValue;
	return _baseAssignValue;
}

var _assignValue;
var hasRequired_assignValue;

function require_assignValue () {
	if (hasRequired_assignValue) return _assignValue;
	hasRequired_assignValue = 1;
	var baseAssignValue = require_baseAssignValue(),
	    eq = requireEq();

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * Assigns `value` to `key` of `object` if the existing value is not equivalent
	 * using [`SameValueZero`](http://ecma-international.org/ecma-262/7.0/#sec-samevaluezero)
	 * for equality comparisons.
	 *
	 * @private
	 * @param {Object} object The object to modify.
	 * @param {string} key The key of the property to assign.
	 * @param {*} value The value to assign.
	 */
	function assignValue(object, key, value) {
	  var objValue = object[key];
	  if (!(hasOwnProperty.call(object, key) && eq(objValue, value)) ||
	      (value === undefined && !(key in object))) {
	    baseAssignValue(object, key, value);
	  }
	}

	_assignValue = assignValue;
	return _assignValue;
}

var _baseSet;
var hasRequired_baseSet;

function require_baseSet () {
	if (hasRequired_baseSet) return _baseSet;
	hasRequired_baseSet = 1;
	var assignValue = require_assignValue(),
	    castPath = require_castPath(),
	    isIndex = require_isIndex(),
	    isObject = requireIsObject(),
	    toKey = require_toKey();

	/**
	 * The base implementation of `_.set`.
	 *
	 * @private
	 * @param {Object} object The object to modify.
	 * @param {Array|string} path The path of the property to set.
	 * @param {*} value The value to set.
	 * @param {Function} [customizer] The function to customize path creation.
	 * @returns {Object} Returns `object`.
	 */
	function baseSet(object, path, value, customizer) {
	  if (!isObject(object)) {
	    return object;
	  }
	  path = castPath(path, object);

	  var index = -1,
	      length = path.length,
	      lastIndex = length - 1,
	      nested = object;

	  while (nested != null && ++index < length) {
	    var key = toKey(path[index]),
	        newValue = value;

	    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
	      return object;
	    }

	    if (index != lastIndex) {
	      var objValue = nested[key];
	      newValue = customizer ? customizer(objValue, key, nested) : undefined;
	      if (newValue === undefined) {
	        newValue = isObject(objValue)
	          ? objValue
	          : (isIndex(path[index + 1]) ? [] : {});
	      }
	    }
	    assignValue(nested, key, newValue);
	    nested = nested[key];
	  }
	  return object;
	}

	_baseSet = baseSet;
	return _baseSet;
}

var set_1;
var hasRequiredSet;

function requireSet () {
	if (hasRequiredSet) return set_1;
	hasRequiredSet = 1;
	var baseSet = require_baseSet();

	/**
	 * Sets the value at `path` of `object`. If a portion of `path` doesn't exist,
	 * it's created. Arrays are created for missing index properties while objects
	 * are created for all other missing properties. Use `_.setWith` to customize
	 * `path` creation.
	 *
	 * **Note:** This method mutates `object`.
	 *
	 * @static
	 * @memberOf _
	 * @since 3.7.0
	 * @category Object
	 * @param {Object} object The object to modify.
	 * @param {Array|string} path The path of the property to set.
	 * @param {*} value The value to set.
	 * @returns {Object} Returns `object`.
	 * @example
	 *
	 * var object = { 'a': [{ 'b': { 'c': 3 } }] };
	 *
	 * _.set(object, 'a[0].b.c', 4);
	 * console.log(object.a[0].b.c);
	 * // => 4
	 *
	 * _.set(object, ['x', '0', 'y', 'z'], 5);
	 * console.log(object.x[0].y.z);
	 * // => 5
	 */
	function set(object, path, value) {
	  return object == null ? object : baseSet(object, path, value);
	}

	set_1 = set;
	return set_1;
}

var setExports = requireSet();
var set = /*@__PURE__*/getDefaultExportFromCjs(setExports);

/**
 * A specialized version of `baseAggregator` for arrays.
 *
 * @private
 * @param {Array} [array] The array to iterate over.
 * @param {Function} setter The function to set `accumulator` values.
 * @param {Function} iteratee The iteratee to transform keys.
 * @param {Object} accumulator The initial aggregated object.
 * @returns {Function} Returns `accumulator`.
 */

var _arrayAggregator;
var hasRequired_arrayAggregator;

function require_arrayAggregator () {
	if (hasRequired_arrayAggregator) return _arrayAggregator;
	hasRequired_arrayAggregator = 1;
	function arrayAggregator(array, setter, iteratee, accumulator) {
	  var index = -1,
	      length = array == null ? 0 : array.length;

	  while (++index < length) {
	    var value = array[index];
	    setter(accumulator, value, iteratee(value), array);
	  }
	  return accumulator;
	}

	_arrayAggregator = arrayAggregator;
	return _arrayAggregator;
}

/**
 * Creates a base function for methods like `_.forIn` and `_.forOwn`.
 *
 * @private
 * @param {boolean} [fromRight] Specify iterating from right to left.
 * @returns {Function} Returns the new base function.
 */

var _createBaseFor;
var hasRequired_createBaseFor;

function require_createBaseFor () {
	if (hasRequired_createBaseFor) return _createBaseFor;
	hasRequired_createBaseFor = 1;
	function createBaseFor(fromRight) {
	  return function(object, iteratee, keysFunc) {
	    var index = -1,
	        iterable = Object(object),
	        props = keysFunc(object),
	        length = props.length;

	    while (length--) {
	      var key = props[fromRight ? length : ++index];
	      if (iteratee(iterable[key], key, iterable) === false) {
	        break;
	      }
	    }
	    return object;
	  };
	}

	_createBaseFor = createBaseFor;
	return _createBaseFor;
}

var _baseFor;
var hasRequired_baseFor;

function require_baseFor () {
	if (hasRequired_baseFor) return _baseFor;
	hasRequired_baseFor = 1;
	var createBaseFor = require_createBaseFor();

	/**
	 * The base implementation of `baseForOwn` which iterates over `object`
	 * properties returned by `keysFunc` and invokes `iteratee` for each property.
	 * Iteratee functions may exit iteration early by explicitly returning `false`.
	 *
	 * @private
	 * @param {Object} object The object to iterate over.
	 * @param {Function} iteratee The function invoked per iteration.
	 * @param {Function} keysFunc The function to get the keys of `object`.
	 * @returns {Object} Returns `object`.
	 */
	var baseFor = createBaseFor();

	_baseFor = baseFor;
	return _baseFor;
}

var _baseForOwn;
var hasRequired_baseForOwn;

function require_baseForOwn () {
	if (hasRequired_baseForOwn) return _baseForOwn;
	hasRequired_baseForOwn = 1;
	var baseFor = require_baseFor(),
	    keys = requireKeys();

	/**
	 * The base implementation of `_.forOwn` without support for iteratee shorthands.
	 *
	 * @private
	 * @param {Object} object The object to iterate over.
	 * @param {Function} iteratee The function invoked per iteration.
	 * @returns {Object} Returns `object`.
	 */
	function baseForOwn(object, iteratee) {
	  return object && baseFor(object, iteratee, keys);
	}

	_baseForOwn = baseForOwn;
	return _baseForOwn;
}

var _createBaseEach;
var hasRequired_createBaseEach;

function require_createBaseEach () {
	if (hasRequired_createBaseEach) return _createBaseEach;
	hasRequired_createBaseEach = 1;
	var isArrayLike = requireIsArrayLike();

	/**
	 * Creates a `baseEach` or `baseEachRight` function.
	 *
	 * @private
	 * @param {Function} eachFunc The function to iterate over a collection.
	 * @param {boolean} [fromRight] Specify iterating from right to left.
	 * @returns {Function} Returns the new base function.
	 */
	function createBaseEach(eachFunc, fromRight) {
	  return function(collection, iteratee) {
	    if (collection == null) {
	      return collection;
	    }
	    if (!isArrayLike(collection)) {
	      return eachFunc(collection, iteratee);
	    }
	    var length = collection.length,
	        index = fromRight ? length : -1,
	        iterable = Object(collection);

	    while ((fromRight ? index-- : ++index < length)) {
	      if (iteratee(iterable[index], index, iterable) === false) {
	        break;
	      }
	    }
	    return collection;
	  };
	}

	_createBaseEach = createBaseEach;
	return _createBaseEach;
}

var _baseEach;
var hasRequired_baseEach;

function require_baseEach () {
	if (hasRequired_baseEach) return _baseEach;
	hasRequired_baseEach = 1;
	var baseForOwn = require_baseForOwn(),
	    createBaseEach = require_createBaseEach();

	/**
	 * The base implementation of `_.forEach` without support for iteratee shorthands.
	 *
	 * @private
	 * @param {Array|Object} collection The collection to iterate over.
	 * @param {Function} iteratee The function invoked per iteration.
	 * @returns {Array|Object} Returns `collection`.
	 */
	var baseEach = createBaseEach(baseForOwn);

	_baseEach = baseEach;
	return _baseEach;
}

var _baseAggregator;
var hasRequired_baseAggregator;

function require_baseAggregator () {
	if (hasRequired_baseAggregator) return _baseAggregator;
	hasRequired_baseAggregator = 1;
	var baseEach = require_baseEach();

	/**
	 * Aggregates elements of `collection` on `accumulator` with keys transformed
	 * by `iteratee` and values set by `setter`.
	 *
	 * @private
	 * @param {Array|Object} collection The collection to iterate over.
	 * @param {Function} setter The function to set `accumulator` values.
	 * @param {Function} iteratee The iteratee to transform keys.
	 * @param {Object} accumulator The initial aggregated object.
	 * @returns {Function} Returns `accumulator`.
	 */
	function baseAggregator(collection, setter, iteratee, accumulator) {
	  baseEach(collection, function(value, key, collection) {
	    setter(accumulator, value, iteratee(value), collection);
	  });
	  return accumulator;
	}

	_baseAggregator = baseAggregator;
	return _baseAggregator;
}

var _createAggregator;
var hasRequired_createAggregator;

function require_createAggregator () {
	if (hasRequired_createAggregator) return _createAggregator;
	hasRequired_createAggregator = 1;
	var arrayAggregator = require_arrayAggregator(),
	    baseAggregator = require_baseAggregator(),
	    baseIteratee = require_baseIteratee(),
	    isArray = requireIsArray();

	/**
	 * Creates a function like `_.groupBy`.
	 *
	 * @private
	 * @param {Function} setter The function to set accumulator values.
	 * @param {Function} [initializer] The accumulator object initializer.
	 * @returns {Function} Returns the new aggregator function.
	 */
	function createAggregator(setter, initializer) {
	  return function(collection, iteratee) {
	    var func = isArray(collection) ? arrayAggregator : baseAggregator,
	        accumulator = initializer ? initializer() : {};

	    return func(collection, setter, baseIteratee(iteratee, 2), accumulator);
	  };
	}

	_createAggregator = createAggregator;
	return _createAggregator;
}

var groupBy_1;
var hasRequiredGroupBy;

function requireGroupBy () {
	if (hasRequiredGroupBy) return groupBy_1;
	hasRequiredGroupBy = 1;
	var baseAssignValue = require_baseAssignValue(),
	    createAggregator = require_createAggregator();

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * Creates an object composed of keys generated from the results of running
	 * each element of `collection` thru `iteratee`. The order of grouped values
	 * is determined by the order they occur in `collection`. The corresponding
	 * value of each key is an array of elements responsible for generating the
	 * key. The iteratee is invoked with one argument: (value).
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Collection
	 * @param {Array|Object} collection The collection to iterate over.
	 * @param {Function} [iteratee=_.identity] The iteratee to transform keys.
	 * @returns {Object} Returns the composed aggregate object.
	 * @example
	 *
	 * _.groupBy([6.1, 4.2, 6.3], Math.floor);
	 * // => { '4': [4.2], '6': [6.1, 6.3] }
	 *
	 * // The `_.property` iteratee shorthand.
	 * _.groupBy(['one', 'two', 'three'], 'length');
	 * // => { '3': ['one', 'two'], '5': ['three'] }
	 */
	var groupBy = createAggregator(function(result, value, key) {
	  if (hasOwnProperty.call(result, key)) {
	    result[key].push(value);
	  } else {
	    baseAssignValue(result, key, [value]);
	  }
	});

	groupBy_1 = groupBy;
	return groupBy_1;
}

var groupByExports = requireGroupBy();
var groupBy = /*@__PURE__*/getDefaultExportFromCjs(groupByExports);

function groupByAsMap(arr, getter) {
  return arr.reduce(function (obj, item) {
    var groupKey = get(item, getter);
    if (!obj.has(groupKey)) {
      obj.set(groupKey, []);
    }
    obj.set(groupKey, obj.get(groupKey).concat([item]));
    return obj;
  }, new Map());
}

var mapValues_1;
var hasRequiredMapValues;

function requireMapValues () {
	if (hasRequiredMapValues) return mapValues_1;
	hasRequiredMapValues = 1;
	var baseAssignValue = require_baseAssignValue(),
	    baseForOwn = require_baseForOwn(),
	    baseIteratee = require_baseIteratee();

	/**
	 * Creates an object with the same keys as `object` and values generated
	 * by running each own enumerable string keyed property of `object` thru
	 * `iteratee`. The iteratee is invoked with three arguments:
	 * (value, key, object).
	 *
	 * @static
	 * @memberOf _
	 * @since 2.4.0
	 * @category Object
	 * @param {Object} object The object to iterate over.
	 * @param {Function} [iteratee=_.identity] The function invoked per iteration.
	 * @returns {Object} Returns the new mapped object.
	 * @see _.mapKeys
	 * @example
	 *
	 * var users = {
	 *   'fred':    { 'user': 'fred',    'age': 40 },
	 *   'pebbles': { 'user': 'pebbles', 'age': 1 }
	 * };
	 *
	 * _.mapValues(users, function(o) { return o.age; });
	 * // => { 'fred': 40, 'pebbles': 1 } (iteration order is not guaranteed)
	 *
	 * // The `_.property` iteratee shorthand.
	 * _.mapValues(users, 'age');
	 * // => { 'fred': 40, 'pebbles': 1 } (iteration order is not guaranteed)
	 */
	function mapValues(object, iteratee) {
	  var result = {};
	  iteratee = baseIteratee(iteratee, 3);

	  baseForOwn(object, function(value, key, object) {
	    baseAssignValue(result, key, iteratee(value, key, object));
	  });
	  return result;
	}

	mapValues_1 = mapValues;
	return mapValues_1;
}

var mapValuesExports = requireMapValues();
var mapValues = /*@__PURE__*/getDefaultExportFromCjs(mapValuesExports);

var flatten_1;
var hasRequiredFlatten;

function requireFlatten () {
	if (hasRequiredFlatten) return flatten_1;
	hasRequiredFlatten = 1;
	var baseFlatten = require_baseFlatten();

	/**
	 * Flattens `array` a single level deep.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Array
	 * @param {Array} array The array to flatten.
	 * @returns {Array} Returns the new flattened array.
	 * @example
	 *
	 * _.flatten([1, [2, [3, [4]], 5]]);
	 * // => [1, 2, [3, [4]], 5]
	 */
	function flatten(array) {
	  var length = array == null ? 0 : array.length;
	  return length ? baseFlatten(array, 1) : [];
	}

	flatten_1 = flatten;
	return flatten_1;
}

var flattenExports = requireFlatten();
var flatten = /*@__PURE__*/getDefaultExportFromCjs(flattenExports);

var keyBy_1;
var hasRequiredKeyBy;

function requireKeyBy () {
	if (hasRequiredKeyBy) return keyBy_1;
	hasRequiredKeyBy = 1;
	var baseAssignValue = require_baseAssignValue(),
	    createAggregator = require_createAggregator();

	/**
	 * Creates an object composed of keys generated from the results of running
	 * each element of `collection` thru `iteratee`. The corresponding value of
	 * each key is the last element responsible for generating the key. The
	 * iteratee is invoked with one argument: (value).
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Collection
	 * @param {Array|Object} collection The collection to iterate over.
	 * @param {Function} [iteratee=_.identity] The iteratee to transform keys.
	 * @returns {Object} Returns the composed aggregate object.
	 * @example
	 *
	 * var array = [
	 *   { 'dir': 'left', 'code': 97 },
	 *   { 'dir': 'right', 'code': 100 }
	 * ];
	 *
	 * _.keyBy(array, function(o) {
	 *   return String.fromCharCode(o.code);
	 * });
	 * // => { 'a': { 'dir': 'left', 'code': 97 }, 'd': { 'dir': 'right', 'code': 100 } }
	 *
	 * _.keyBy(array, 'dir');
	 * // => { 'left': { 'dir': 'left', 'code': 97 }, 'right': { 'dir': 'right', 'code': 100 } }
	 */
	var keyBy = createAggregator(function(result, value, key) {
	  baseAssignValue(result, key, value);
	});

	keyBy_1 = keyBy;
	return keyBy_1;
}

var keyByExports = requireKeyBy();
var keyBy = /*@__PURE__*/getDefaultExportFromCjs(keyByExports);

/**
 * dimensions validator
 *
 * @param {array} dimensions
 */

function validateMapperDefinition(dimensions) {
  if (!Array.isArray(dimensions)) {
    throw new RawGraphsError("dimesions must be an array");
  }
  if (dimensions.length === 0) {
    throw new RawGraphsError("empty dimensions");
  }
}
function validateDeclarativeMapperDefinition(dimensions) {
  if (dimensions.length === 0) {
    throw new RawGraphsError("empty dimensions");
  }
  var getters = dimensions.filter(function (d) {
    return d.operation === "get";
  });
  var grouperTypes = ["rollup", "rollups"];
  var grouperDimension = dimensions.filter(function (d) {
    return grouperTypes.indexOf(d.operation) !== -1;
  });
  if (grouperDimension.length > 1) {
    throw new RawGraphsError("only one operation among " + grouperTypes.join(",") + " is allowed");
  }
  if (getters.length === 0 && !grouperDimension.length) {
    throw new RawGraphsError("at least one get operation must be present in a dimension set, or an operation among " + grouperTypes.join(",") + " must be specified");
  }
  if (getters.length > 0 && grouperDimension.length) {
    throw new RawGraphsError("'" + grouperDimension[0].operation + "' operation was specified, you cannot define other get operations");
  }
}

/**
 * mapping validator
 *
 * @param {array} mapper definition
 * @param {object} mapping configuration
 * @param {object} types column datatypes
 *
 */

function validateMapping(dimensions, _mapping, types) {
  //mapping values must be column names
  var mapping = mapValues(_mapping, function (v) {
    return _extends({}, v, {
      value: Array.isArray(v.value) ? v.value : isString(v.value) ? [v.value] : []
    });
  });
  var dimensionsById = keyBy(dimensions, "id");

  // validating that all required dimensions are provided to mapping
  var requiredDimensions = dimensions.filter(function (d) {
    return d.required;
  }).map(function (d) {
    return d.id;
  }).sort();
  var providedDimensions = Object.keys(mapping).filter(function (k) {
    return get(mapping[k], "value") && mapping[k].value.length > 0;
  }).sort();
  var missing = difference(requiredDimensions, providedDimensions);
  var errors = [];
  if (missing.length > 0) {
    var err = "Some required dimensions were not mapped. Missing ids are: " + missing.join(", ");
    errors.push(err);
  }

  // validating that provided dimensions are mapped to correct types ("validTypes" attibute of dimension)
  // validating multiple attribute
  providedDimensions.forEach(function (d) {
    var values = mapping[d].value || [];
    var dim = dimensionsById[d];
    var validTypes = get(dim, "validTypes");
    if (validTypes && types) {
      validTypes = Array.isArray(validTypes) ? validTypes : [validTypes];
      validTypes = validTypes.map(function (item) {
        return item.toLowerCase();
      });
      values.forEach(function (v) {
        var type = getTypeName(types[v]);
        if (validTypes && validTypes.indexOf(type.toLowerCase()) === -1) {
          errors.push("Invalid type: column " + v + " of type " + type + " cannot be used on dimension with id " + d + ", accepting " + validTypes.join(", "));
        }
      });
    }
    var multiple = get(dim, "multiple", false);
    if (!multiple && values && values.length > 1) {
      errors.push("dimension " + d + " does not support multiple columns in mapping");
    }
    var minValues = get(dim, "minValues");
    if (minValues !== undefined && (!values || values.length < minValues)) {
      errors.push("dimension " + d + " requires at least " + minValues + " columns in mappung");
    }
    var maxValues = get(dim, "maxValues");
    if (maxValues !== undefined && (!values || values.length > maxValues)) {
      errors.push("dimension " + d + " accepts at most " + maxValues + " columns in mappung");
    }
  });

  // #TODO: [future] if using registered functions check for existence
  // #TODO: [future] if using expressions check for existence
  // #TODO: check for multiple, minValues, maxValues

  if (errors.length) {
    throw new RawGraphsError(errors.join("\n"));
  }
}
function annotateMapping(dimensions, _mapping, types) {
  var dimensionsById = keyBy(dimensions, "id");
  var mapping = {};
  var dimensionsIds = Object.keys(dimensionsById);
  Object.keys(_mapping).forEach(function (id) {
    mapping[id] = _extends({}, _mapping[id]);
    var dim = dimensionsById[id];
    //dimension not mapped: set value to empty
    if (!mapping[id].value || mapping[id].value === undefined) {
      mapping[id].value = [];
    } else {
      //not-multiple values back to scalar
      if (!dim.multiple) {
        var v = Array.isArray(mapping[id].value) ? mapping[id].value[0] : mapping[id].value;
        mapping[id].value = v;
        if (dim.aggregation) {
          var aggregationConfig = get(mapping[id], "config.aggregation", []);
          var aggregationForDimension = Array.isArray(aggregationConfig) ? aggregationConfig[0] : aggregationConfig;
          mapping[id].config = _extends({}, mapping[id].config || {}, {
            aggregation: aggregationForDimension
          });
        }

        //setting data type
        mapping[id].dataType = get(types, v);
      } else {
        //setting data types for multiple dimensions
        mapping[id].dataType = mapping[id].value.map(function (v) {
          return get(types, v);
        });
      }
    }
  });
  dimensionsIds.forEach(function (dimId) {
    if (!mapping[dimId]) {
      mapping[dimId] = {
        value: dimensionsById[dimId].multiple ? [] : undefined
      };
    }
  });
  return mapping;
}
function hydrateProxies(dimensions, mapping) {
  var m = mapValues(mapping, function (v) {
    return _extends({}, v, {
      value: Array.isArray(v.value) ? v.value : [v.value]
    });
  });
  var proxiesDimensions = dimensions.filter(function (dim) {
    return dim.operation === "proxy";
  });
  proxiesDimensions.forEach(function (dimension) {
    var targets = get(dimension, "targets");
    if (!targets) {
      return;
    }
    var targetDimensions = Object.keys(targets);
    targetDimensions.forEach(function (targetDimensionId) {
      var targetsMap = targets[targetDimensionId];
      //should be an obj with keys as target expressions and values as source expressions
      Object.keys(targetsMap).forEach(function (targetExpression) {
        var sourceExpression = targetsMap[targetExpression];
        var value = get(mapping, "[" + dimension.id + "][" + sourceExpression + "]");
        if (!m[targetDimensionId]) {
          m[targetDimensionId] = {};
        }
        set(m[targetDimensionId], targetExpression, value);
      });
    });
  });
  return m;
}
function arrayGetter(names) {
  if (Array.isArray(names)) {
    return names.length === 1 ? function (item) {
      return get(item, names[0]);
    } : function (item) {
      return names.map(function (name) {
        return get(item, name);
      });
    };
  }
  return function (item) {
    return get(item, names);
  };
}

/**
 * mapper generator
 *
 * @param {array} dimensions mapper definition
 * @param {object} mapping mapping configuration
 * @param {types} types column types
 * @return {function} the mapper function
 */

// #TODO: REFACTOR
function makeMapper(dimensionsWithOperations, _mapping, types) {
  validateDeclarativeMapperDefinition(dimensionsWithOperations);
  var mapping = hydrateProxies(dimensionsWithOperations, _mapping);
  validateMapping(dimensionsWithOperations, mapping, types);
  mapping = mapValues(_mapping, function (v) {
    return _extends({}, v, {
      value: Array.isArray(v.value) ? v.value : isString(v.value) ? [v.value] : []
    });
  });
  var mappingValues = mapValues(mapping, function (v) {
    return v.value;
  });
  var mappingConfigs = mapValues(mapping, function (v) {
    return get(v, "config");
  });
  var getDimensions = dimensionsWithOperations.filter(function (d) {
    return d.operation === "get" && mappingValues[d.id] !== undefined;
  }).map(function (g) {
    return g.id;
  });
  var groupAggregateDimension = get(find(dimensionsWithOperations, function (d) {
    return d.operation === "groupAggregate" && mappingValues[d.id] !== undefined;
  }), "id");
  var groupByDimension = get(find(dimensionsWithOperations, function (d) {
    return d.operation === "groupBy" && mappingValues[d.id] !== undefined;
  }), "id");
  var groupDimension = get(find(dimensionsWithOperations, function (d) {
    return d.operation === "group" && mappingValues[d.id] !== undefined;
  }), "id");
  var groupsDimension = get(find(dimensionsWithOperations, function (d) {
    return d.operation === "groups" && mappingValues[d.id] !== undefined;
  }), "id");
  var rollupDimension = get(find(dimensionsWithOperations, function (d) {
    return d.operation === "rollup" && mappingValues[d.id] !== undefined;
  }), "id");
  var rollupsDimension = get(find(dimensionsWithOperations, function (d) {
    return d.operation === "rollups" && mappingValues[d.id] !== undefined;
  }), "id");
  var rollupLeafDimension = get(find(dimensionsWithOperations, function (d) {
    return d.operation === "rollupLeaf" && mappingValues[d.id] !== undefined;
  }), "id");

  //#TODO ... is this still needed?
  get(find(dimensionsWithOperations, function (d) {
    return d.operation === "hierarchy" && mappingValues[d.id] !== undefined;
  }), "id");

  //#TODO: TAKE IN ACCOUNT GROUP AGGREGATE DUE TO FORMATS
  getDimensions.filter(function (id) {
    return get(mappingConfigs[id], "format");
  });
  var candidateGroupers = [groupByDimension, groupDimension, groupsDimension, rollupDimension, rollupsDimension].filter(function (x) {
    return !!x;
  });
  if (candidateGroupers.length > 1) {
    throw new RawGraphsError("only one of these operations is allowed in a mapper definition: 'group', 'groups', 'groupBy', 'rollup', 'rollups'");
  }
  var grouperDimension;
  if (candidateGroupers.length) {
    grouperDimension = candidateGroupers[0];
  }
  var rollupGrouperDimension = rollupDimension || rollupsDimension;
  return function (data) {
    if (!data) {
      return;
    }
    var tabularData;

    //apply grouping operations if any
    if (groupAggregateDimension) {
      // #todo: this is complex. allow only strings in this case
      var identifiers = flatten([mappingValues[groupAggregateDimension]]);
      var dataGroups = groupBy(data, function (row) {
        var labelPieces = identifiers.map(function (x) {
          return get(row, x);
        });
        return JSON.stringify(labelPieces);
      });
      tabularData = Object.keys(dataGroups).map(function (label) {
        var item = {};
        var group = dataGroups[label];
        item[groupAggregateDimension] = JSON.parse(label);
        if (item[groupAggregateDimension].length === 1) {
          item[groupAggregateDimension] = item[groupAggregateDimension][0];
        }
        getDimensions.forEach(function (getter) {
          var getterColumn = mappingValues[getter];
          //#GET HERE
          var getterFunction = arrayGetter(getterColumn);
          var allData = group.map(function (d) {
            return getterFunction(d);
          });
          var getterInAggregator = identifiers.indexOf(getterColumn) !== -1;
          var aggregator = get(mappingConfigs[getter], "aggregation", getterInAggregator ? function (data) {
            return data[0];
          } : function (data) {
            return data.length;
          });
          var aggregatorFunction = Array.isArray(getterColumn) && getterColumn.length > 1 ? getAggregatorArray(aggregator, getterColumn.length) : getAggregator(aggregator);
          item[getter] = aggregatorFunction(allData);
        });
        if (groupDimension || groupsDimension) {
          if (Array.isArray(mappingValues[groupDimension])) {
            item[groupDimension] = mappingValues[groupDimension].map(function (v) {
              return get(group[0], v);
            });
          } else {
            item[groupDimension] = get(group[0], mappingValues[groupDimension]);
          }
        }
        return item;
      });
    } else {
      var getterFunctionsById = getDimensions.reduce(function (acc, id) {
        acc[id] = arrayGetter(mappingValues[id]);
        return acc;
      }, {});
      var itemFiller = function itemFiller(row) {
        return mapValues(getterFunctionsById, function (f) {
          return f(row);
        });
      };
      tabularData = data.map(function (row) {
        var item = itemFiller(row);
        if (grouperDimension && mappingValues[grouperDimension]) {
          if (Array.isArray(mappingValues[grouperDimension])) {
            item[grouperDimension] = mappingValues[grouperDimension].map(function (v) {
              return get(row, v);
            });
          } else {
            item[grouperDimension] = get(row, mappingValues[grouperDimension]);
          }
        }
        // getter for rollup aggregation
        // notice that the name __leaf is used only internally.
        if (rollupGrouperDimension && mappingConfigs[rollupGrouperDimension] || rollupLeafDimension) {
          var rollupConfigAggregationTarget;
          if (rollupLeafDimension) {
            rollupConfigAggregationTarget = get(mappingValues, rollupLeafDimension);
          } else {
            rollupConfigAggregationTarget = get(mappingConfigs, "[" + rollupGrouperDimension + "].leafAggregation[1]");
          }
          var getterFunction = arrayGetter(rollupConfigAggregationTarget);
          item["__leaf"] = getterFunction(row);
        }
        return item;
      });
    }

    //#TODO
    //apply hierarchy operation if any
    // if (hierarchyDimension) {
    //   // ...
    // }

    if (grouperDimension) {
      if (groupByDimension) {
        return groupByAsMap(tabularData, groupByDimension);
      }
      var grouperDims = Array.isArray(mappingValues[grouperDimension]) ? mappingValues[grouperDimension] : [mappingValues[grouperDimension]];
      var grouperGetters = range(grouperDims.length).map(function (idx) {
        return function (item) {
          return item[grouperDimension][idx];
        };
      });
      if (groupDimension) {
        return d3Array.group.apply(void 0, [tabularData].concat(grouperGetters));
      }
      if (groupsDimension) {
        return d3Array.groups.apply(void 0, [tabularData].concat(grouperGetters));
      }
      if (rollupGrouperDimension) {
        var rollupAggregation = function rollupAggregation(v) {
          return v.length;
        };
        var aggregatorFunction;
        if (rollupLeafDimension) {
          var _ref = [get(mappingConfigs, "[" + rollupLeafDimension + "].aggregation"), get(mappingValues, rollupLeafDimension)],
            aggName = _ref[0],
            targetColumn = _ref[1];
          aggregatorFunction = Array.isArray(targetColumn) && targetColumn.length > 1 ? getAggregatorArray(aggName, targetColumn.length) : getAggregator(aggName);
        } else {
          var rollupConfigAggregation = get(mappingConfigs, "[" + rollupGrouperDimension + "].leafAggregation");
          if (rollupConfigAggregation) {
            if (!Array.isArray(rollupConfigAggregation) || rollupConfigAggregation.length !== 2) {
              throw new RawGraphsError("Rollup aggregation should be an array with aggregation function and target column");
            }
            var _aggName = rollupConfigAggregation[0],
              _targetColumn = rollupConfigAggregation[1];
            aggregatorFunction = Array.isArray(_targetColumn) && _targetColumn.length > 1 ? getAggregatorArray(_aggName, _targetColumn.length) : getAggregator(_aggName);
          }
        }
        if (aggregatorFunction) {
          var leafGetter = arrayGetter("__leaf");
          var wrappedAggregatorFunction = function wrappedAggregatorFunction(items) {
            return aggregatorFunction(items.map(leafGetter));
          };
          rollupAggregation = wrappedAggregatorFunction;
        }
        var finalRollupFunction = rollupDimension ? d3Array.rollup : d3Array.rollups;
        return finalRollupFunction.apply(void 0, [tabularData, rollupAggregation].concat(grouperGetters));
      }
    }
    return tabularData;
  };
}

var _baseIsDate;
var hasRequired_baseIsDate;

function require_baseIsDate () {
	if (hasRequired_baseIsDate) return _baseIsDate;
	hasRequired_baseIsDate = 1;
	var baseGetTag = require_baseGetTag(),
	    isObjectLike = requireIsObjectLike();

	/** `Object#toString` result references. */
	var dateTag = '[object Date]';

	/**
	 * The base implementation of `_.isDate` without Node.js optimizations.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a date object, else `false`.
	 */
	function baseIsDate(value) {
	  return isObjectLike(value) && baseGetTag(value) == dateTag;
	}

	_baseIsDate = baseIsDate;
	return _baseIsDate;
}

var isDate_1;
var hasRequiredIsDate;

function requireIsDate () {
	if (hasRequiredIsDate) return isDate_1;
	hasRequiredIsDate = 1;
	var baseIsDate = require_baseIsDate(),
	    baseUnary = require_baseUnary(),
	    nodeUtil = require_nodeUtil();

	/* Node.js helper references. */
	var nodeIsDate = nodeUtil && nodeUtil.isDate;

	/**
	 * Checks if `value` is classified as a `Date` object.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a date object, else `false`.
	 * @example
	 *
	 * _.isDate(new Date);
	 * // => true
	 *
	 * _.isDate('Mon April 23 2012');
	 * // => false
	 */
	var isDate = nodeIsDate ? baseUnary(nodeIsDate) : baseIsDate;

	isDate_1 = isDate;
	return isDate_1;
}

var isDateExports = requireIsDate();
var isDate = /*@__PURE__*/getDefaultExportFromCjs(isDateExports);

var _isNaN;
var hasRequired_isNaN;

function require_isNaN () {
	if (hasRequired_isNaN) return _isNaN;
	hasRequired_isNaN = 1;
	var isNumber = requireIsNumber();

	/**
	 * Checks if `value` is `NaN`.
	 *
	 * **Note:** This method is based on
	 * [`Number.isNaN`](https://mdn.io/Number/isNaN) and is not the same as
	 * global [`isNaN`](https://mdn.io/isNaN) which returns `true` for
	 * `undefined` and other non-number values.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is `NaN`, else `false`.
	 * @example
	 *
	 * _.isNaN(NaN);
	 * // => true
	 *
	 * _.isNaN(new Number(NaN));
	 * // => true
	 *
	 * isNaN(undefined);
	 * // => true
	 *
	 * _.isNaN(undefined);
	 * // => false
	 */
	function isNaN(value) {
	  // An `NaN` primitive is the only value that is not equal to itself.
	  // Perform the `toStringTag` check first to avoid errors with some
	  // ActiveX objects in IE.
	  return isNumber(value) && value != +value;
	}

	_isNaN = isNaN;
	return _isNaN;
}

var _isNaNExports = require_isNaN();
var isNaN = /*@__PURE__*/getDefaultExportFromCjs(_isNaNExports);

var maxBy_1;
var hasRequiredMaxBy;

function requireMaxBy () {
	if (hasRequiredMaxBy) return maxBy_1;
	hasRequiredMaxBy = 1;
	var baseExtremum = require_baseExtremum(),
	    baseGt = require_baseGt(),
	    baseIteratee = require_baseIteratee();

	/**
	 * This method is like `_.max` except that it accepts `iteratee` which is
	 * invoked for each element in `array` to generate the criterion by which
	 * the value is ranked. The iteratee is invoked with one argument: (value).
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Math
	 * @param {Array} array The array to iterate over.
	 * @param {Function} [iteratee=_.identity] The iteratee invoked per element.
	 * @returns {*} Returns the maximum value.
	 * @example
	 *
	 * var objects = [{ 'n': 1 }, { 'n': 2 }];
	 *
	 * _.maxBy(objects, function(o) { return o.n; });
	 * // => { 'n': 2 }
	 *
	 * // The `_.property` iteratee shorthand.
	 * _.maxBy(objects, 'n');
	 * // => { 'n': 2 }
	 */
	function maxBy(array, iteratee) {
	  return (array && array.length)
	    ? baseExtremum(array, baseIteratee(iteratee, 2), baseGt)
	    : undefined;
	}

	maxBy_1 = maxBy;
	return maxBy_1;
}

var maxByExports = requireMaxBy();
var maxBy = /*@__PURE__*/getDefaultExportFromCjs(maxByExports);

//date formats mapping

/*

%a - abbreviated weekday name.*
%A - full weekday name.*
%b - abbreviated month name.*
%B - full month name.*
%c - the locale’s date and time, such as %x, %X.*
%d - zero-padded day of the month as a decimal number [01,31].
%e - space-padded day of the month as a decimal number [ 1,31]; equivalent to %_d.
%f - microseconds as a decimal number [000000, 999999].
%g - ISO 8601 week-based year without century as a decimal number [00,99].
%G - ISO 8601 week-based year with century as a decimal number.
%H - hour (24-hour clock) as a decimal number [00,23].
%I - hour (12-hour clock) as a decimal number [01,12].
%j - day of the year as a decimal number [001,366].
%m - month as a decimal number [01,12].
%M - minute as a decimal number [00,59].
%L - milliseconds as a decimal number [000, 999].
%p - either AM or PM.*
%q - quarter of the year as a decimal number [1,4].
%Q - milliseconds since UNIX epoch.
%s - seconds since UNIX epoch.
%S - second as a decimal number [00,61].
%u - Monday-based (ISO 8601) weekday as a decimal number [1,7].
%U - Sunday-based week of the year as a decimal number [00,53].
%V - ISO 8601 week of the year as a decimal number [01, 53].
%w - Sunday-based weekday as a decimal number [0,6].
%W - Monday-based week of the year as a decimal number [00,53].
%x - the locale’s date, such as %-m/%-d/%Y.*
%X - the locale’s time, such as %-I:%M:%S %p.*
%y - year without century as a decimal number [00,99].
%Y - year with century as a decimal number, such as 1999.
%Z - time zone offset, such as -0700, -07:00, -07, or Z.
%% - a literal percent sign (%).

*/

/* 

Input	Example	Description
YY	18	Two-digit year
YYYY	2018	Four-digit year
M	1-12	Month, beginning at 1
MM	01-12	Month, 2-digits
MMM	Jan-Dec	The abbreviated month name
MMMM	January-December	The full month name
D	1-31	Day of month
DD	01-31	Day of month, 2-digits
H	0-23	Hours
HH	00-23	Hours, 2-digits
h	1-12	Hours, 12-hour clock
hh	01-12	Hours, 12-hour clock, 2-digits
m	0-59	Minutes
mm	00-59	Minutes, 2-digits
s	0-59	Seconds
ss	00-59	Seconds, 2-digits
S	0-9	Hundreds of milliseconds, 1-digit
SS	00-99	Tens of milliseconds, 2-digits
SSS	000-999	Milliseconds, 3-digits
Z	-05:00	Offset from UTC
ZZ	-0500	Compact offset from UTC, 2-digits
A	AM PM	Post or ante meridiem, upper-case
a	am pm	Post or ante meridiem, lower-case
Do	1st... 31st	Day of Month with ordinal

*/

//#TODO: HANDLE DATEFORMATS WITH REGISTRATION APPROACH + DEFAULT

var dateTokensMap = {
  YYYY: "%Y",
  MM: "%m",
  DD: "%d",
  YY: "%y",
  Month: "%B",
  HH: "%H",
  mm: "%M",
  ss: "%S"
};
var translateDateFormat = function translateDateFormat(df) {
  var out = new String(df);
  Object.keys(dateTokensMap).forEach(function (token) {
    var reg = new RegExp(token, "g");
    out = out.replace(reg, dateTokensMap[token]);
  });
  return out;
};

// actual dateFormats export
var formatsLabels = ["YYYY-MM-DD", "DD/MM/YYYY", "YYYY-MM", "YY-MM", "MM/YY", "MM/YYYY", "DD Month YYYY", "YYYY", "YYYY-MM-DD HH:mm:ss", "YYYY-MM-DDTHH:mm:ss"];
var dateFormats = {};
formatsLabels.forEach(function (label) {
  dateFormats[label] = translateDateFormat(label);
});

var EMPTY_DATE_MARKER = "__||_||_||__";
function getFormatter(dataType, parsingOptions) {
  if (parsingOptions === void 0) {
    parsingOptions = {};
  }
  if (!isPlainObject(dataType)) {
    //we have no format, just trying to parse the date with Date.
    if (getType(dataType) === Date) {
      return function (value) {
        if (!value) {
          return EMPTY_DATE_MARKER;
        }
        return new Date(value);
      };
    }
  }
  if (isFunction(dataType.decode)) {
    return dataType.decode;
  }

  //as our date parsers return 'null' when failing parsing we need another marker. see https://github.com/d3/d3-time-format
  if (getType(dataType) === Date) {
    if (isString(dataType.dateFormat) && !!dateFormats[dataType.dateFormat]) {
      var mappedFormat = dateFormats[dataType.dateFormat];
      var parser = parsingOptions.dateLocale ? d3TimeFormat.timeFormatLocale(parsingOptions.dateLocale).parse(mappedFormat) : d3TimeFormat.timeParse(mappedFormat);
      return function (value) {
        if (!value) {
          return EMPTY_DATE_MARKER;
        }
        var parsedValue = parser(value);
        return parsedValue;
      };
    }
  }
  if (getType(dataType) === Number) {
    var _parsingOptions = parsingOptions,
      locale = _parsingOptions.locale,
      decimal = _parsingOptions.decimal,
      group = _parsingOptions.group,
      numerals = _parsingOptions.numerals;
    if (locale || decimal || group || numerals) {
      var numberParser = new NumberParser({
        locale: locale,
        decimal: decimal,
        group: group,
        numerals: numerals
      });
      return function (value) {
        return value !== "" ? numberParser.parse(value) : null;
      };
    }
  }
  return undefined;
}
function getValueType(value, options) {
  if (options === void 0) {
    options = {};
  }
  var _options = options,
    strict = _options.strict,
    locale = _options.locale,
    numberParser = _options.numberParser,
    dateParser = _options.dateParser;
  var jsonValue = value;
  if (!strict) {
    try {
      jsonValue = JSON.parse(value);
    } catch (err) {}
  }
  if (numberParser) {
    var numberFromParser = numberParser.parse(jsonValue);
    if (isNumber(numberFromParser) && !isNaN(numberFromParser)) {
      return {
        type: "number",
        locale: locale,
        decimal: numberParser.decimal,
        group: numberParser.group,
        numerals: numberParser.numerals
      };
    }
  }
  if (isNumber(jsonValue)) {
    return "number";
  }

  // #TODO: understand if we should handle boolean type
  // if (isBoolean(jsonValue)) {
  //   return {
  //     type: 'string',
  //     formatBoolean: true,
  //   }
  // }

  if (isDate(value)) {
    return "date";
  }

  //testing "YYYY-MM-DD" date format
  if (dateParser) {
    var dateFormatTest = dateFormats["YYYY-MM-DD"];
    var testDateWithFormat = dateParser(dateFormatTest)(value);
    if (testDateWithFormat !== null) {
      return {
        type: "date",
        dateFormat: "YYYY-MM-DD"
      };
    }
  }

  //testing "YYYY-MM-DDTHH:mm:ss" date format
  if (dateParser) {
    var _dateFormatTest = dateFormats["YYYY-MM-DDTHH:mm:ss"];
    var _testDateWithFormat = dateParser(_dateFormatTest)(value);
    if (_testDateWithFormat !== null) {
      return {
        type: "date",
        dateFormat: "YYYY-MM-DDTHH:mm:ss"
      };
    }
  }
  return "string";
}
function castTypeToString(type) {
  return type.name ? type.name.toLowerCase() : type;
}

/**
 * Types guessing
 *
 * @param {array} data data to be parsed (list of objects)
 * @param {parsingOptions} parsingOptions 
 * @return {DataTypes} the types guessed (object with column names as keys and value type as value)
 */
function inferTypes(data, parsingOptions) {
  if (parsingOptions === void 0) {
    parsingOptions = {};
  }
  var candidateTypes = {};
  if (!Array.isArray(data)) {
    return candidateTypes;
  }
  var _parsingOptions2 = parsingOptions,
    strict = _parsingOptions2.strict,
    locale = _parsingOptions2.locale,
    decimal = _parsingOptions2.decimal,
    group = _parsingOptions2.group,
    numerals = _parsingOptions2.numerals,
    dateLocale = _parsingOptions2.dateLocale;
  var numberParser;
  if (locale || decimal || group || numerals) {
    numberParser = new NumberParser({
      locale: locale,
      decimal: decimal,
      group: group,
      numerals: numerals
    });
  }
  var dateParser;
  if (dateLocale) {
    dateParser = d3TimeFormat.timeFormatLocale(dateLocale).parse;
  } else {
    dateParser = d3TimeFormat.timeParse;
  }
  data.forEach(function (datum, rowIndex) {
    Object.keys(datum).forEach(function (key) {
      if (candidateTypes[key] === undefined) {
        candidateTypes[key] = [];
      }
      var inferredType = getValueType(datum[key], {
        strict: strict,
        numberParser: numberParser,
        locale: locale,
        dateParser: dateParser
      });
      candidateTypes[key].push(castTypeToString(inferredType));
    });
  });
  var inferredTypes = {};
  Object.keys(candidateTypes).map(function (k) {
    var counts = {};
    candidateTypes[k].forEach(function (type) {
      if (!counts[type]) {
        counts[type] = {
          count: 0,
          value: type
        };
      }
      counts[type].count += 1;
    });
    var mostFrequentTypeKey = maxBy(Object.keys(counts), function (t) {
      return counts[t].count;
    });
    inferredTypes[k] = counts[mostFrequentTypeKey].value;
  });
  return inferredTypes;
}
function basicGetter(rowValue, dataType) {
  if (rowValue === null || rowValue === undefined) {
    return null;
  }
  return dataType(rowValue);
}
function checkTypeAndGetFinalValue(value, type) {
  if (type === Number && value !== null && isNaN(value)) {
    throw new RawGraphsError("invalid type number for value " + value);
  }

  //as our date parsers return 'null' when failing parsing we need another marker. see https://github.com/d3/d3-time-format
  if (type === Date) {
    if (value === EMPTY_DATE_MARKER) {
      return null;
    } else {
      if (!(value instanceof Date)) {
        throw new RawGraphsError("invalid type date for value " + value);
      }
    }
  }
  return value;
}

// builds a parser function
function rowParser(types, parsingOptions, onError) {
  if (parsingOptions === void 0) {
    parsingOptions = {};
  }
  var propGetters = {};
  Object.keys(types).forEach(function (k) {
    var dataType = types[k];
    var type = getType(dataType);
    var formatter = getFormatter(dataType, parsingOptions);
    propGetters[k] = function (row) {
      var rowValue = get(row, k);
      var formattedValue = formatter ? formatter(rowValue) : rowValue;
      var out = basicGetter(formattedValue, formatter ? function (x) {
        return x;
      } : type);
      out = checkTypeAndGetFinalValue(out, type);
      return out;
    };
  });
  return function (row, i) {
    var error = {};
    var out = {};
    Object.keys(propGetters).forEach(function (k) {
      var getter = propGetters[k];
      try {
        out[k] = getter(row);
      } catch (err) {
        out[k] = undefined;
        error[k] = err.toString();
      }
    });
    if (Object.keys(error).length) {
      onError && onError(error, i);
    }
    return out;
  };
}
function filterEmpty(row) {
  return Object.values(row).filter(function (x) {
    return x !== null && x !== "";
  }).length > 0;
}
function parseRows(data, dataTypes, parsingOptions) {
  //#TODO: eventually add a sentinel to stop parsing
  var errors = [];
  var parser = rowParser(dataTypes, parsingOptions, function (error, i) {
    errors.push({
      row: i,
      error: error
    });
  });
  var dataset = data.map(parser).filter(filterEmpty);
  return [dataset, errors];
}

/**
 * Dataset parser
 *
 * @param {array} data data to be parsed (list of objects)
 * @param {DataTypes} [types] optional column types
 * @param {ParsingOptions} [parsingOptions] optional parsing options
 * @return {ParserResult} dataset, dataTypes, errors
 */
function parseDataset(data, types, parsingOptions) {
  var dataTypes = types || inferTypes(data, parsingOptions);
  var _parseRows = parseRows(data, dataTypes, parsingOptions),
    dataset = _parseRows[0],
    errors = _parseRows[1];
  return {
    dataset: dataset,
    dataTypes: dataTypes,
    errors: errors
  };
}

var isEqual_1;
var hasRequiredIsEqual;

function requireIsEqual () {
	if (hasRequiredIsEqual) return isEqual_1;
	hasRequiredIsEqual = 1;
	var baseIsEqual = require_baseIsEqual();

	/**
	 * Performs a deep comparison between two values to determine if they are
	 * equivalent.
	 *
	 * **Note:** This method supports comparing arrays, array buffers, booleans,
	 * date objects, error objects, maps, numbers, `Object` objects, regexes,
	 * sets, strings, symbols, and typed arrays. `Object` objects are compared
	 * by their own, not inherited, enumerable properties. Functions and DOM
	 * nodes are compared by strict equality, i.e. `===`.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Lang
	 * @param {*} value The value to compare.
	 * @param {*} other The other value to compare.
	 * @returns {boolean} Returns `true` if the values are equivalent, else `false`.
	 * @example
	 *
	 * var object = { 'a': 1 };
	 * var other = { 'a': 1 };
	 *
	 * _.isEqual(object, other);
	 * // => true
	 *
	 * object === other;
	 * // => false
	 */
	function isEqual(value, other) {
	  return baseIsEqual(value, other);
	}

	isEqual_1 = isEqual;
	return isEqual_1;
}

var isEqualExports = requireIsEqual();
var isEqual = /*@__PURE__*/getDefaultExportFromCjs(isEqualExports);

var uniqBy_1;
var hasRequiredUniqBy;

function requireUniqBy () {
	if (hasRequiredUniqBy) return uniqBy_1;
	hasRequiredUniqBy = 1;
	var baseIteratee = require_baseIteratee(),
	    baseUniq = require_baseUniq();

	/**
	 * This method is like `_.uniq` except that it accepts `iteratee` which is
	 * invoked for each element in `array` to generate the criterion by which
	 * uniqueness is computed. The order of result values is determined by the
	 * order they occur in the array. The iteratee is invoked with one argument:
	 * (value).
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Array
	 * @param {Array} array The array to inspect.
	 * @param {Function} [iteratee=_.identity] The iteratee invoked per element.
	 * @returns {Array} Returns the new duplicate free array.
	 * @example
	 *
	 * _.uniqBy([2.1, 1.2, 2.3], Math.floor);
	 * // => [2.1, 1.2]
	 *
	 * // The `_.property` iteratee shorthand.
	 * _.uniqBy([{ 'x': 1 }, { 'x': 2 }, { 'x': 1 }], 'x');
	 * // => [{ 'x': 1 }, { 'x': 2 }]
	 */
	function uniqBy(array, iteratee) {
	  return (array && array.length) ? baseUniq(array, baseIteratee(iteratee, 2)) : [];
	}

	uniqBy_1 = uniqBy;
	return uniqBy_1;
}

var uniqByExports = requireUniqBy();
var uniqBy = /*@__PURE__*/getDefaultExportFromCjs(uniqByExports);

var NO_COLOR = "#cccccc";
var sequential = {
  interpolateBlues: {
    value: d3ScaleChromatic__namespace.interpolateBlues,
    label: "Blues (sequential)"
  },
  interpolateGreens: {
    value: d3ScaleChromatic__namespace.interpolateGreens,
    label: "Greens (sequential)"
  },
  interpolateReds: {
    value: d3ScaleChromatic__namespace.interpolateReds,
    label: "Reds (sequential)"
  }
};
var diverging = {
  interpolateRdBu: {
    value: d3ScaleChromatic__namespace.interpolateRdBu,
    label: "RdBu (diverging)"
  },
  interpolateBrBG: {
    value: d3ScaleChromatic__namespace.interpolateBrBG,
    label: "BrBG (diverging)"
  },
  interpolatePiYG: {
    value: d3ScaleChromatic__namespace.interpolatePiYG,
    label: "PiYG (diverging)"
  }
};
var ordinal = {
  schemeCategory10: {
    value: d3ScaleChromatic__namespace.schemeCategory10,
    label: "Category10 (ordinal)"
  },
  interpolateTurbo: {
    value: d3ScaleChromatic__namespace.interpolateTurbo,
    label: "Interpolate Turbo (ordinal)"
  },
  interpolateSpectral: {
    value: d3ScaleChromatic__namespace.interpolateSpectral,
    label: "Interpolate Spectral (ordinal)"
  }
};
/**
 * @constant
 * @description Color presets objects
 */
var colorPresets = {
  sequential: sequential,
  diverging: diverging,
  ordinal: ordinal
};

/**
 * @constant
 * @description Scale types (names)
 */
var scaleTypes = Object.keys(colorPresets);

// A fixed scheme (e.g. 10 colours) with more categories than colours: repeat it
// with shifted lightness so every category still gets its own colour.
function extendRange(colors, n) {
  if (colors.length >= n) return colors;
  var shifts = [-0.14, 0.16, -0.26, 0.28, -0.36, 0.38];
  var out = [].concat(colors);
  for (var i = colors.length; i < n; i++) {
    var shift = shifts[(Math.floor(i / colors.length) - 1) % shifts.length];
    var c = d3Color__namespace.hsl(colors[i % colors.length]);
    c.l = Math.min(0.92, Math.max(0.12, c.l + shift));
    out.push(c.formatHex());
  }
  return out;
}

/**
 *
 * @param {*} scaleType
 * @param {*} domain
 * @param {*} interpolator
 * @returns {function} a d3 scale
 */
function getPresetScale(scaleType, domain, interpolator) {
  if (scaleType === "sequential") {
    if (!colorPresets.sequential[interpolator]) {
      throw new RawGraphsError("interpolator " + interpolator + " not valid for sequential scaletype");
    }
    return d3Scale.scaleSequential(colorPresets.sequential[interpolator].value).domain(domain).unknown(NO_COLOR).clamp(true);
  } else if (scaleType === "diverging") {
    if (!colorPresets.diverging[interpolator]) {
      throw new RawGraphsError("interpolator " + interpolator + " not valid for diverging scaletype");
    }
    return d3Scale.scaleDiverging(colorPresets.diverging[interpolator].value).domain(domain).unknown(NO_COLOR).clamp(true);
  } else {
    if (!colorPresets.ordinal[interpolator]) {
      throw new RawGraphsError("interpolator " + interpolator + " not valid for ordinal scaletype");
    }
    var interpolatorValue = colorPresets.ordinal[interpolator].value;
    var scaleRange = Array.isArray(interpolatorValue) ? extendRange(interpolatorValue, domain.length) : d3Interpolate.quantize(interpolatorValue, domain.length);
    return d3Scale.scaleOrdinal().domain(domain).range(scaleRange).unknown(NO_COLOR);
  }
}

/**
 * Extracts the color domain, given a color dataset, a color data type and a scale type
 * for sequential scales will return 2 points domain (min and max values)
 * for diverging scales will have 3 points domain (min value, mid value and max value)
 * for ordinal scales the domain consists of all unique values found in the color dataset
 * @param {*} colorDataset
 * @param {*} colorDataType
 * @param {*} scaleType
 * @returns {Array}
 */
function getColorDomain(colorDataset, colorDataType, scaleType) {
  var sample = get(colorDataset, "[0]");
  var sampleDataType = sample !== undefined ? getValueType(sample) : colorDataType;
  if (sampleDataType === "string" || scaleType === "ordinal") {
    return uniqBy([].concat(colorDataset), function (item) {
      return item && item.toString();
    }).sort();
  } else {
    var typedDataset = colorDataset;
    if (scaleType === "diverging") {
      var minValue = d3Array.min(typedDataset);
      var maxValue = d3Array.max(typedDataset);
      var midValue = 0;
      if (sampleDataType === "date") {
        midValue = new Date((minValue.getTime() + maxValue.getTime()) / 2);
      } else {
        midValue = (minValue + maxValue) / 2;
      }
      return [minValue, midValue, maxValue];
    } else {
      return d3Array.extent(typedDataset);
    }
  }
}
function finalizeScale(inputScale, userScaleValuesMapped, scaleType) {
  if (inputScale.range && isEqual(inputScale.range().map(function (d) {
    return d3Color__namespace.color(d).formatHex();
  }), userScaleValuesMapped.range)) {
    return inputScale.copy().domain(userScaleValuesMapped.domain);
  } else {
    if (scaleType === "ordinal") {
      return inputScale.copy().domain(userScaleValuesMapped.domain).range(userScaleValuesMapped.range);
    } else {
      return inputScale.copy().domain(userScaleValuesMapped.domain).interpolator(d3Interpolate.interpolateRgbBasis(userScaleValuesMapped.range));
    }
  }
}
function getUserScaleValuesMapped(userScaleValues) {
  return {
    range: userScaleValues.map(function (item) {
      return item.range;
    }),
    domain: userScaleValues.map(function (item) {
      return item.domain;
    })
  };
}

/**
 * Compute the initial ranges and domains, given a domain, a scale type and an interpolator. Used to initialize the values that can be overridden by the user
 * @param {*} domain
 * @param {*} scaleType
 * @param {*} interpolator
 * @returns {Array.<Object>}
 */
function getInitialScaleValues(domain, scaleType, interpolator) {
  var inputScale = getPresetScale(scaleType, domain, interpolator);
  return domain.map(function (d, i) {
    return {
      domain: d,
      range: d3Color__namespace.color(inputScale(d)).formatHex(),
      index: i
    };
  });
}

/**
 *
 * @param {Array} colorDataset the array of values of the dataset mapped on the color dimension
 * @param {'number'|'string'|'date'|DataTypeObject} colorDataType the type of the
 * @param {string} scaleType the name of the scale type used
 * @param {string} interpolator the name of the interpolator used (must be compatible with scaleType)
 * @param {Array.<Object>} userScaleValues overrides of ranges/domains points provided by the user
 * @returns {function} The d3 color scale
 */
function getColorScale(colorDataset, colorDataType, scaleType, interpolator, userScaleValues) {
  if (!colorDataset || !colorDataset.length || !colorDataType) {
    return getDefaultColorScale(NO_COLOR);
  }
  var domain = getColorDomain(colorDataset, colorDataType, scaleType);
  var presetScale = getPresetScale(scaleType, domain, interpolator);
  var scaleValues = userScaleValues || getInitialScaleValues(domain, scaleType, interpolator);
  var scaleValuesMapped = getUserScaleValuesMapped(scaleValues);
  var finalScale = finalizeScale(presetScale, scaleValuesMapped, scaleType);
  return finalScale;
}

/**
 * @param {*} defaultColor
 * @returns A d3 scale that map any value to the default color.
 */
function getDefaultColorScale(defaultColor) {
  return d3Scale.scaleOrdinal().unknown(defaultColor);
}

/**
 * @description gets the array of names of available scale types, given the color data type and color dataset
 * @param {*} colorDataType
 * @param {*} colorDataset
 * @returns {Array.<string>}
 */
function getAvailableScaleTypes(colorDataType, colorDataset) {
  if (!colorDataset || !Array.isArray(colorDataset) || !colorDataset.length) {
    return ["ordinal"];
  }
  if (colorDataType === "number" || colorDataType === "date") {
    var sample = colorDataset[0];
    var valueType = getValueType(sample);
    if (valueType === "number" || valueType === "date") {
      return scaleTypes;
    }
  }
  return ["ordinal"];
}

/** Error message constants. */

var negate_1;
var hasRequiredNegate;

function requireNegate () {
	if (hasRequiredNegate) return negate_1;
	hasRequiredNegate = 1;
	var FUNC_ERROR_TEXT = 'Expected a function';

	/**
	 * Creates a function that negates the result of the predicate `func`. The
	 * `func` predicate is invoked with the `this` binding and arguments of the
	 * created function.
	 *
	 * @static
	 * @memberOf _
	 * @since 3.0.0
	 * @category Function
	 * @param {Function} predicate The predicate to negate.
	 * @returns {Function} Returns the new negated function.
	 * @example
	 *
	 * function isEven(n) {
	 *   return n % 2 == 0;
	 * }
	 *
	 * _.filter([1, 2, 3, 4, 5, 6], _.negate(isEven));
	 * // => [1, 3, 5]
	 */
	function negate(predicate) {
	  if (typeof predicate != 'function') {
	    throw new TypeError(FUNC_ERROR_TEXT);
	  }
	  return function() {
	    var args = arguments;
	    switch (args.length) {
	      case 0: return !predicate.call(this);
	      case 1: return !predicate.call(this, args[0]);
	      case 2: return !predicate.call(this, args[0], args[1]);
	      case 3: return !predicate.call(this, args[0], args[1], args[2]);
	    }
	    return !predicate.apply(this, args);
	  };
	}

	negate_1 = negate;
	return negate_1;
}

var _basePickBy;
var hasRequired_basePickBy;

function require_basePickBy () {
	if (hasRequired_basePickBy) return _basePickBy;
	hasRequired_basePickBy = 1;
	var baseGet = require_baseGet(),
	    baseSet = require_baseSet(),
	    castPath = require_castPath();

	/**
	 * The base implementation of  `_.pickBy` without support for iteratee shorthands.
	 *
	 * @private
	 * @param {Object} object The source object.
	 * @param {string[]} paths The property paths to pick.
	 * @param {Function} predicate The function invoked per property.
	 * @returns {Object} Returns the new object.
	 */
	function basePickBy(object, paths, predicate) {
	  var index = -1,
	      length = paths.length,
	      result = {};

	  while (++index < length) {
	    var path = paths[index],
	        value = baseGet(object, path);

	    if (predicate(value, path)) {
	      baseSet(result, castPath(path, object), value);
	    }
	  }
	  return result;
	}

	_basePickBy = basePickBy;
	return _basePickBy;
}

var _getSymbolsIn;
var hasRequired_getSymbolsIn;

function require_getSymbolsIn () {
	if (hasRequired_getSymbolsIn) return _getSymbolsIn;
	hasRequired_getSymbolsIn = 1;
	var arrayPush = require_arrayPush(),
	    getPrototype = require_getPrototype(),
	    getSymbols = require_getSymbols(),
	    stubArray = requireStubArray();

	/* Built-in method references for those with the same name as other `lodash` methods. */
	var nativeGetSymbols = Object.getOwnPropertySymbols;

	/**
	 * Creates an array of the own and inherited enumerable symbols of `object`.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @returns {Array} Returns the array of symbols.
	 */
	var getSymbolsIn = !nativeGetSymbols ? stubArray : function(object) {
	  var result = [];
	  while (object) {
	    arrayPush(result, getSymbols(object));
	    object = getPrototype(object);
	  }
	  return result;
	};

	_getSymbolsIn = getSymbolsIn;
	return _getSymbolsIn;
}

/**
 * This function is like
 * [`Object.keys`](http://ecma-international.org/ecma-262/7.0/#sec-object.keys)
 * except that it includes inherited enumerable properties.
 *
 * @private
 * @param {Object} object The object to query.
 * @returns {Array} Returns the array of property names.
 */

var _nativeKeysIn;
var hasRequired_nativeKeysIn;

function require_nativeKeysIn () {
	if (hasRequired_nativeKeysIn) return _nativeKeysIn;
	hasRequired_nativeKeysIn = 1;
	function nativeKeysIn(object) {
	  var result = [];
	  if (object != null) {
	    for (var key in Object(object)) {
	      result.push(key);
	    }
	  }
	  return result;
	}

	_nativeKeysIn = nativeKeysIn;
	return _nativeKeysIn;
}

var _baseKeysIn;
var hasRequired_baseKeysIn;

function require_baseKeysIn () {
	if (hasRequired_baseKeysIn) return _baseKeysIn;
	hasRequired_baseKeysIn = 1;
	var isObject = requireIsObject(),
	    isPrototype = require_isPrototype(),
	    nativeKeysIn = require_nativeKeysIn();

	/** Used for built-in method references. */
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * The base implementation of `_.keysIn` which doesn't treat sparse arrays as dense.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @returns {Array} Returns the array of property names.
	 */
	function baseKeysIn(object) {
	  if (!isObject(object)) {
	    return nativeKeysIn(object);
	  }
	  var isProto = isPrototype(object),
	      result = [];

	  for (var key in object) {
	    if (!(key == 'constructor' && (isProto || !hasOwnProperty.call(object, key)))) {
	      result.push(key);
	    }
	  }
	  return result;
	}

	_baseKeysIn = baseKeysIn;
	return _baseKeysIn;
}

var keysIn_1;
var hasRequiredKeysIn;

function requireKeysIn () {
	if (hasRequiredKeysIn) return keysIn_1;
	hasRequiredKeysIn = 1;
	var arrayLikeKeys = require_arrayLikeKeys(),
	    baseKeysIn = require_baseKeysIn(),
	    isArrayLike = requireIsArrayLike();

	/**
	 * Creates an array of the own and inherited enumerable property names of `object`.
	 *
	 * **Note:** Non-object values are coerced to objects.
	 *
	 * @static
	 * @memberOf _
	 * @since 3.0.0
	 * @category Object
	 * @param {Object} object The object to query.
	 * @returns {Array} Returns the array of property names.
	 * @example
	 *
	 * function Foo() {
	 *   this.a = 1;
	 *   this.b = 2;
	 * }
	 *
	 * Foo.prototype.c = 3;
	 *
	 * _.keysIn(new Foo);
	 * // => ['a', 'b', 'c'] (iteration order is not guaranteed)
	 */
	function keysIn(object) {
	  return isArrayLike(object) ? arrayLikeKeys(object, true) : baseKeysIn(object);
	}

	keysIn_1 = keysIn;
	return keysIn_1;
}

var _getAllKeysIn;
var hasRequired_getAllKeysIn;

function require_getAllKeysIn () {
	if (hasRequired_getAllKeysIn) return _getAllKeysIn;
	hasRequired_getAllKeysIn = 1;
	var baseGetAllKeys = require_baseGetAllKeys(),
	    getSymbolsIn = require_getSymbolsIn(),
	    keysIn = requireKeysIn();

	/**
	 * Creates an array of own and inherited enumerable property names and
	 * symbols of `object`.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @returns {Array} Returns the array of property names and symbols.
	 */
	function getAllKeysIn(object) {
	  return baseGetAllKeys(object, keysIn, getSymbolsIn);
	}

	_getAllKeysIn = getAllKeysIn;
	return _getAllKeysIn;
}

var pickBy_1;
var hasRequiredPickBy;

function requirePickBy () {
	if (hasRequiredPickBy) return pickBy_1;
	hasRequiredPickBy = 1;
	var arrayMap = require_arrayMap(),
	    baseIteratee = require_baseIteratee(),
	    basePickBy = require_basePickBy(),
	    getAllKeysIn = require_getAllKeysIn();

	/**
	 * Creates an object composed of the `object` properties `predicate` returns
	 * truthy for. The predicate is invoked with two arguments: (value, key).
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Object
	 * @param {Object} object The source object.
	 * @param {Function} [predicate=_.identity] The function invoked per property.
	 * @returns {Object} Returns the new object.
	 * @example
	 *
	 * var object = { 'a': 1, 'b': '2', 'c': 3 };
	 *
	 * _.pickBy(object, _.isNumber);
	 * // => { 'a': 1, 'c': 3 }
	 */
	function pickBy(object, predicate) {
	  if (object == null) {
	    return {};
	  }
	  var props = arrayMap(getAllKeysIn(object), function(prop) {
	    return [prop];
	  });
	  predicate = baseIteratee(predicate);
	  return basePickBy(object, props, function(value, path) {
	    return predicate(value, path[0]);
	  });
	}

	pickBy_1 = pickBy;
	return pickBy_1;
}

var omitBy_1;
var hasRequiredOmitBy;

function requireOmitBy () {
	if (hasRequiredOmitBy) return omitBy_1;
	hasRequiredOmitBy = 1;
	var baseIteratee = require_baseIteratee(),
	    negate = requireNegate(),
	    pickBy = requirePickBy();

	/**
	 * The opposite of `_.pickBy`; this method creates an object composed of
	 * the own and inherited enumerable string keyed properties of `object` that
	 * `predicate` doesn't return truthy for. The predicate is invoked with two
	 * arguments: (value, key).
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Object
	 * @param {Object} object The source object.
	 * @param {Function} [predicate=_.identity] The function invoked per property.
	 * @returns {Object} Returns the new object.
	 * @example
	 *
	 * var object = { 'a': 1, 'b': '2', 'c': 3 };
	 *
	 * _.omitBy(object, _.isNumber);
	 * // => { 'b': '2' }
	 */
	function omitBy(object, predicate) {
	  return pickBy(object, negate(baseIteratee(predicate)));
	}

	omitBy_1 = omitBy;
	return omitBy_1;
}

var omitByExports = requireOmitBy();
var omitBy = /*@__PURE__*/getDefaultExportFromCjs(omitByExports);

/**
 * @constant
 * @global
 * @description base options that are injected in all charts and extended by the visualOptions declared by the chart implementation
 * @type {Object}
 * @default
 */
exports.baseOptions = {
  width: {
    type: "number",
    label: "Width (px)",
    "default": 805,
    container: "width",
    group: "artboard"
  },
  height: {
    type: "number",
    label: "Height (px)",
    "default": 600,
    container: "height",
    group: "artboard"
  },
  background: {
    type: "color",
    label: "Background",
    "default": "#FFFFFF",
    group: "artboard"
  }
};

/**
 *
 * @param {*} newOptions options that will be merged with baseOptions
 */

function overrideBaseOptions(newOptions) {
  exports.baseOptions = _extends({}, exports.baseOptions, newOptions);
}
function getDefaultOptionsValues(definition, mapping) {
  //repeated options are empy at beginning
  return mapValues(definition, function (field) {
    if (!field.repeatFor) {
      return field["default"];
    }
    var mappingItem = get(mapping, field.repeatFor);
    var mappingValue = get(mappingItem, "value", []);
    var repeatDefault = get(field, repeatDefault);
    var getDefaultValue = function getDefaultValue(field, idx) {
      return field["default"];
    };
    if (Array.isArray(repeatDefault)) {
      getDefaultValue = function getDefaultValue(field, idx) {
        return get(repeatDefault, "[" + idx + "]", field["default"]);
      };
    }
    return mappingValue.map(function (v, i) {
      return getDefaultValue(field, i);
    });
  });
}
function getOptionsConfig(visualModelOptions) {
  return _extends({}, exports.baseOptions, visualModelOptions || {});
}

/**
 * Helper function for checking predicates, used in getEnabledOptions
 *
 * @param {*} conditionObject
 * @param {*} values
 */
function checkPredicates(conditionObject, values) {
  var tests = Object.keys(conditionObject).map(function (key) {
    return values[key] === conditionObject[key];
  });
  if (tests.filter(function (x) {
    return !!x;
  }).length) {
    return false;
  } else {
    return true;
  }
}
function checkMapping(requiredDimensions, mapping, optionName) {
  if (!requiredDimensions) {
    return true;
  }
  if (requiredDimensions && !Array.isArray(requiredDimensions)) {
    throw new RawGraphsError("the property \"requiredDimensions\" on " + optionName + " option definition must be an array, if present");
  }
  var unmappedDimensions = requiredDimensions.map(function (r) {
    return get(mapping[r], "value", []);
  }).filter(function (x) {
    return !x.length;
  });
  return unmappedDimensions.length === 0;
}
function getEnabledOptions(definition, values, mapping) {
  var out = {};
  Object.keys(definition).forEach(function (optionName) {
    out[optionName] = true;
    if (isPlainObject(definition[optionName].disabled)) {
      out[optionName] = out[optionName] && checkPredicates(definition[optionName].disabled, values);
    }
    if (Array.isArray(definition[optionName].requiredDimensions)) {
      out[optionName] = out[optionName] && checkMapping(definition[optionName].requiredDimensions, mapping, optionName);
    }
  });
  return out;
}
function getContainerOptionValue(item, optionsConfig, optionsValues) {
  var currentConfig = optionsConfig[item];
  var modifier = optionsValues[item] || 0;
  if (isPlainObject(currentConfig.containerCondition)) {
    var tests = Object.keys(currentConfig.containerCondition).map(function (key) {
      return optionsValues[key] === currentConfig.containerCondition[key];
    });
    if (tests.filter(function (x) {
      return !!x;
    }).length) {
      return modifier;
    }
    return 0;
  } else {
    return modifier;
  }
}
function getContainerOptions(optionsConfig, optionsValues) {
  var widthOptions = Object.keys(optionsConfig).filter(function (name) {
    return get(optionsConfig[name], "container") === "width";
  });
  var heightOptions = Object.keys(optionsConfig).filter(function (name) {
    return get(optionsConfig[name], "container") === "height";
  });
  var backgroundOptions = Object.keys(optionsConfig).filter(function (name) {
    var container = get(optionsConfig[name], "container");
    return get(container, "style") === "background";
  });
  var width = widthOptions.reduce(function (acc, item) {
    var modifier = getContainerOptionValue(item, optionsConfig, optionsValues);
    return acc + modifier;
  }, 0);
  var height = heightOptions.reduce(function (acc, item) {
    var modifier = getContainerOptionValue(item, optionsConfig, optionsValues);
    return acc + modifier;
  }, 0);
  var style = {};
  if (backgroundOptions.length) {
    style["background"] = optionsValues[backgroundOptions[0]];
  }
  return {
    width: width,
    height: height,
    style: style
  };
}
function validateEnum(def, value) {
  var validValues = get(def, "options", []);
  if (validValues.length && validValues.indexOf(value) === -1) {
    throw new RawGraphsError(value + " is not a valid option");
  }
  return value;
}
function validateText(def, value) {
  if (!isString(value)) {
    throw new RawGraphsError("String expected");
  }
  validateEnum(value);
  var len = get(value, "length");
  var minLength = get(def, "minLength");
  if (minLength !== undefined && len < minLength) {
    throw new RawGraphsError("Min length is " + minLength);
  }
  var maxLength = get(def, "maxLength");
  if (maxLength !== undefined && len > maxLength) {
    throw new RawGraphsError("Max length is " + maxLength);
  }
  return value;
}
function validateNumber(def, value) {
  if (!isNumber(value)) {
    throw new RawGraphsError("Number expected");
  }
  validateEnum(value);
  return value;
}
function validateRange(def, value) {
  return value;
}
function validateColor(def, value) {
  validateEnum(value);
  return value;
}
function simplifyDataType(dataType) {
  return dataType ? dataType.type || dataType : dataType;
}
function validateColorScale(def, value, mapping, dataTypes, data, vizData, chartImplementation, visualOptions) {
  var colorDataset, colorDataType, mappingValue;
  var domainFunction = def.domain;
  if (domainFunction) {
    var annotatedMapping = annotateMapping(chartImplementation.dimensions, mapping, dataTypes);
    Object.keys(annotatedMapping).forEach(function (k) {
      if (Array.isArray(annotatedMapping[k].dataType)) {
        annotatedMapping[k].dataType = annotatedMapping[k].dataType.map(simplifyDataType);
      } else {
        annotatedMapping[k].dataType = simplifyDataType(annotatedMapping[k].dataType);
      }
    });
    var _chartImplementation$ = chartImplementation[domainFunction](vizData, annotatedMapping, visualOptions),
      domain = _chartImplementation$.domain,
      type = _chartImplementation$.type;
    colorDataset = domain;
    colorDataType = type;
  } else {
    var dimension = def.dimension;
    !!dataTypes[mappingValue];
    mappingValue = get(mapping, "[" + dimension + "].value");
    colorDataset = vizData.map(function (d) {
      return get(d, def.dimension);
    });
    colorDataType = dataTypes[mappingValue] ? getTypeName(dataTypes[mappingValue]) : "string";
  }
  var scaleType = value.scaleType,
    interpolator = value.interpolator,
    userScaleValues = value.userScaleValues,
    _value$defaultColor = value.defaultColor,
    defaultColor = _value$defaultColor === void 0 ? "#cccccc" : _value$defaultColor;
  if (!scaleType || !interpolator) {
    return getDefaultColorScale(defaultColor);
  }
  var typedUserScaleValues = colorDataType === "date" ? userScaleValues.map(function (x) {
    return {
      domain: new Date(x.domain),
      range: x.range
    };
  }) : userScaleValues;

  //#TODO CHECK condition
  var filledDataset = colorDataset ? colorDataset.filter(function (x) {
    return x !== undefined;
  }) : colorDataset;
  // const scaleCondition = ((!domainFunction && (!isDimension || (mappingValue && mappingValue.length > 0))) || (domainFunction && colorDataset.length > 0))
  var scaleCondition = colorDataType && filledDataset && filledDataset.length > 0;
  var scale = scaleCondition ? getColorScale(colorDataset, colorDataType, scaleType, interpolator, typedUserScaleValues) : getDefaultColorScale(defaultColor);
  return scale;
}
function validateBoolean(def, value) {
  return value;
}

/**
 * default validators.
 */
var validators = {
  text: validateText,
  number: validateNumber,
  range: validateRange,
  color: validateColor,
  colorScale: validateColorScale,
  "boolean": validateBoolean
};

/**
 * options validation and deserialization
 *
 * @param {object} optionsConfig
 * @param {object} optionsValues
 */
function validateOptions(optionsConfig, optionsValues, mapping, dataTypes, data, vizData, chartImplementation) {
  var validated = {};
  var errors = {};

  //validating not undefined values
  Object.keys(optionsValues).filter(function (k) {
    return optionsValues[k] !== undefined;
  }).map(function (name) {
    var optionConfig = optionsConfig[name];
    if (!optionConfig) {
      throw new ValidationError("Visual option " + name + " is not available");
    }
    var validator = get(validators, optionConfig.type);
    var repeatFor = get(optionConfig, "repeatFor");
    if (validator) {
      if (!repeatFor) {
        //simple case: options is not repeated
        try {
          validated[name] = validator(optionConfig, optionsValues[name], mapping, dataTypes, data, vizData, chartImplementation, optionsValues);
        } catch (err) {
          process.env.NODE_ENV === "development" && console.error(err);
          errors[name] = err.message;
        }
      } else {
        // repeated option case
        // to ease work of rawgraphs frontend, the validation step takes care of integrating missing repeated
        // values with defaults, taking in account `repeatDefault` property if available, `default` otherwise

        var repeatValuesMapping = get(mapping, repeatFor);
        var repeatValues = get(repeatValuesMapping, "value", []);
        validated[name] = repeatValues.map(function (value, idx) {
          try {
            var _extends2;
            var partialMapping = _extends({}, mapping, (_extends2 = {}, _extends2[repeatFor] = _extends({}, mapping[repeatFor], {
              value: [value]
            }), _extends2));
            var hasValue = Array.isArray(optionsValues[name]) && optionsValues[name][idx] !== undefined;
            var partialValue;
            if (hasValue) {
              partialValue = optionsValues[name][idx];
            } else {
              if (Array.isArray(optionConfig.repeatDefault)) {
                partialValue = get(optionConfig.repeatDefault, "[" + idx + "]", optionConfig["default"]);
              } else {
                partialValue = optionConfig["default"];
              }
            }
            return validator(optionConfig, partialValue, partialMapping, dataTypes, data, vizData);
          } catch (err) {
            process.env.NODE_ENV === "development" && console.error(err);
            errors[name + idx] = err.message;
            return optionsValues[name][idx];
          }
        });
      }
    } else {
      validated[name] = optionsValues[name];
    }
  });
  var errorNames = Object.keys(errors);
  if (errorNames.length) {
    // console.error("error in validation", errors)
    throw new ValidationError(errors);
  }
  return validated;
}
function getOptionsValues(definition, values, mapping, dataTypes, data, vizData, chartImplementation) {
  var opts = getDefaultOptionsValues(definition, mapping);
  var valuesClean = omitBy(values, function (v, k) {
    return v == undefined;
  });
  var allValues = _extends({}, opts, valuesClean);

  //removing disabled options
  var enabledOptions = getEnabledOptions(definition, allValues, mapping);
  var valuesCleanNoDisabled = omitBy(values, function (v, k) {
    return !enabledOptions[k];
  });
  var finalValues = _extends({}, opts, valuesCleanNoDisabled);
  return validateOptions(definition, finalValues, mapping, dataTypes, data, vizData, chartImplementation);
}

var isObjectExports = requireIsObject();
var isObject = /*@__PURE__*/getDefaultExportFromCjs(isObjectExports);

/**
 * @class
 * @description Internal class used to represent a visual model with its actual configuration of data, dataTypes, mapping, visualOptions and styles.
 */
var Chart = /*#__PURE__*/function () {
  /**
   * @param {ChartImplementation} chartImplementation chart implementation
   * @param {Array.<Object>} data
   * @param {DataTypes} dataTypes
   * @param {Mapping} mapping
   * @param {VisualOptions} visualOptions
   * @param {Object} styles
   */
  function Chart(chartImplementation, data, dataTypes, mapping, visualOptions, styles) {
    this._chartImplementation = chartImplementation;
    this._data = data;
    if (data && (!dataTypes || typeof dataTypes === "object" && Object.keys(dataTypes).length === 0)) {
      this._dataTypes = inferTypes(data);
    } else {
      this._dataTypes = dataTypes;
    }
    this._mapping = mapping;
    this._visualOptions = visualOptions;
    this._styles = styles;
  }

  /**
   * @param {Array.<Object>} nextData
   * @returns {Chart}
   * @description Sets or updates new data and returns a new Chart instance.
   */
  var _proto = Chart.prototype;
  _proto.data = function data(nextData) {
    if (!arguments.length) {
      return this._data;
    }
    var dataTypes;
    if (!this._dataTypes || typeof this._dataType === "object" && Object.keys(this._dataTypes).length) {
      dataTypes = inferTypes(nextData);
    } else {
      dataTypes = this.dataTypes;
    }
    return new Chart(this._chartImplementation, nextData, dataTypes, this._mapping, this._visualOptions, this._styles);
  }

  /**
   * @param {DataTypes} nextDataTypes
   * @returns {Chart}
   * @description Sets or updates dataTypes and returns a new Chart instance.
   */;
  _proto.dataTypes = function dataTypes(nextDataTypes) {
    if (!arguments.length) {
      return this._dataTypes;
    }
    return new RAWChart(this._chartImplementation, this._data, nextDataTypes, this._mapping, this._visualOptions, this._styles);
  }

  /**
   * @param {Mapping} nextMapping
   * @returns {Chart}
   * @description Sets or updates mapping and returns a new Chart instance.
   */;
  _proto.mapping = function mapping(nextMapping) {
    if (!arguments.length) {
      return this._mapping;
    }
    return new RAWChart(this._chartImplementation, this._data, this._dataTypes, nextMapping, this._visualOptions, this._styles);
  }

  /**
   * @param {VisualOptions} nextVisualOptions
   * @returns {Chart}
   * @description Sets or updates visual options and returns a new Chart instance.
   */;
  _proto.visualOptions = function visualOptions(nextVisualOptions) {
    if (!arguments.length) {
      return this._visualOptions;
    }
    return new RAWChart(this._chartImplementation, this._data, this._dataTypes, this._mapping, nextVisualOptions, this._styles);
  }

  /**
   * @param {styles} Object
   * @returns {Chart}
   * @description Sets or updates styles and returns a new Chart instance.
   */;
  _proto.styles = function styles(_styles) {
    if (!arguments.length) {
      return this._styles;
    }
    return new RAWChart(this._chartImplementation, this._data, this._dataTypes, this._mapping, _visualOptions, _styles);
  }

  /**
   * @param {document} document
   * @param {containerType} string
   * @param {dataReady} (array|object)
   * @returns {Node}
   * @private
   * @description Creates the container node that will be passed to the actual chart implementation. In the current implementation, an svg node is always created.
   */;
  _proto.getContainer = function getContainer(document, containerType, dataReady) {
    var container;
    switch (containerType.toLowerCase()) {
      case "canvas":
        container = document.createElement("canvas");
        break;
      case "div":
        container = document.createElement("div");
        break;
      case "svg":
        container = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        break;
      default:
        throw new RawGraphsError("Container of type " + containerType + " is not supported.");
    }
    var _this$_getOptions = this._getOptions(dataReady),
      optionsConfig = _this$_getOptions.optionsConfig,
      optionsValues = _this$_getOptions.optionsValues;
    var _getContainerOptions = getContainerOptions(optionsConfig, optionsValues),
      width = _getContainerOptions.width,
      height = _getContainerOptions.height,
      style = _getContainerOptions.style;
    if (width) {
      container.setAttribute("width", width);
    }
    if (height) {
      container.setAttribute("height", height);
    }
    if (style) {
      Object.keys(style).forEach(function (k) {
        container.style[k] = style[k];
      });
    }
    return container;
  };
  _proto.mapData = function mapData() {
    var _this = this;
    var dimensions = this._chartImplementation.dimensions;
    validateMapperDefinition(dimensions);
    validateMapping(dimensions, this._mapping, this._dataTypes);
    if (isFunction(this._chartImplementation.mapData)) {
      var annotatedMapping = annotateMapping(dimensions, this._mapping, this._dataTypes);
      return this._chartImplementation.mapData(this._data, annotatedMapping, this._dataTypes, dimensions);
    } else if (isObject(this._chartImplementation.mapData)) {
      var dimensionsWithOperations = dimensions.map(function (dim) {
        return _extends({}, dim, {
          operation: _this._chartImplementation.mapData[dim.id]
        });
      });
      var mapFunction = makeMapper(dimensionsWithOperations, this._mapping, this._dataTypes);
      return mapFunction(this._data);
    } else {
      throw new RawGraphsError("mapData property of chartImplementation should be a function or an object");
    }
  };
  _proto._getOptions = function _getOptions(dataReady) {
    var optionsConfig = getOptionsConfig(this._chartImplementation.visualOptions);
    var vizData = dataReady || this._getVizData();
    var optionsValues = getOptionsValues(optionsConfig, this._visualOptions, this._mapping, this._dataTypes, this._data, vizData, this._chartImplementation);
    return {
      optionsConfig: optionsConfig,
      optionsValues: optionsValues
    };
  };
  _proto._getVizData = function _getVizData() {
    return this._chartImplementation.skipMapping ? this._data : this.mapData();
  };
  _proto._getVizStyles = function _getVizStyles() {
    var styles = this._chartImplementation.styles || {};
    var localStyles = this._styles || {};
    var mergedStyles = mergeStyles(styles, localStyles);
    return mergedStyles;
  }

  /**
   * @param {Node} node
   * @param {dataReady} (array|object) mapped data if available
   * @returns {DOMChart}
   */;
  _proto.renderToDOM = function renderToDOM(node, dataReady) {
    if (!this._chartImplementation) {
      throw new RawGraphsError("cannot render: chartImplementation is not set");
    }
    var containerType = get(this._chartImplementation, "type", "svg");
    var container = this.getContainer(node.ownerDocument, containerType, dataReady);
    var vizData = dataReady || this._getVizData();
    var dimensions = this._chartImplementation.dimensions;
    var annotatedMapping = annotateMapping(dimensions, this._mapping, this._dataTypes);
    var styles = this._getVizStyles();
    var _this$_getOptions2 = this._getOptions(vizData);
      _this$_getOptions2.optionsConfig;
      var optionsValues = _this$_getOptions2.optionsValues;
    node.innerHTML = "";
    node.appendChild(container);
    this._chartImplementation.render(container, vizData, optionsValues, annotatedMapping, this._data, styles);
    return new DOMChart(node, this._chartImplementation, this._data, this._dataTypes, this._mapping, this._visualOptions, this._styles);
  }

  /**
   * @param {document} document HTML document context (optional if window is available)
   * @param {dataReady} (array|object) mapped data if available
   * @returns {string}
   */;
  _proto.renderToString = function renderToString(document, dataReady) {
    if (!this._chartImplementation) {
      throw new RawGraphsError("cannot render: chartImplementation is not set");
    }
    if (!document && window === undefined) {
      throw new RawGraphsError("Document must be passed or window available");
    }
    var containerType = get(this._chartImplementation, "type", "svg");
    var container = this.getContainer(document || window.document, containerType, dataReady);
    var vizData = dataReady || this._getVizData();
    var dimensions = this._chartImplementation.dimensions;
    var annotatedMapping = annotateMapping(dimensions, this._mapping, this._dataTypes);
    var styles = this._getVizStyles();
    var _this$_getOptions3 = this._getOptions(vizData);
      _this$_getOptions3.optionsConfig;
      var optionsValues = _this$_getOptions3.optionsValues;
    this._chartImplementation.render(container, vizData, optionsValues, annotatedMapping, this._data, styles);
    return container.outerHTML;
  };
  return Chart;
}();
/**
 * @class
 * @description Internal class used to represent a Chart instance rendered to a DOM node.
 * The class has no extra methods for now, but il could be used to provide an "update" functionality in the future.
 */
var DOMChart = /*#__PURE__*/function (_Chart) {
  function DOMChart(node) {
    var _this2;
    for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
      args[_key - 1] = arguments[_key];
    }
    _this2 = _Chart.call.apply(_Chart, [this].concat(args)) || this;
    _this2._node = node;
    return _this2;
  }
  _inheritsLoose(DOMChart, _Chart);
  return DOMChart;
}(Chart);
/**
 * raw factory function
 * @description This is the entry point for creating a chart with raw. It will return an instance of the RAWChart class
 * @param {ChartImplementation} chartImplementation
 * @param {RawConfig} [config] Config object.
 * @returns {Chart}
 */
function chart(chartImplementation, config) {
  if (config === void 0) {
    config = {};
  }
  var _config = config,
    data = _config.data,
    _config$dataTypes = _config.dataTypes,
    dataTypes = _config$dataTypes === void 0 ? {} : _config$dataTypes,
    mapping = _config.mapping,
    _config$visualOptions = _config.visualOptions,
    visualOptions = _config$visualOptions === void 0 ? {} : _config$visualOptions,
    _config$styles = _config.styles,
    styles = _config$styles === void 0 ? {} : _config$styles;
  return new Chart(chartImplementation, data, dataTypes, mapping, visualOptions, styles);
}

function scaleType(scale) {
  if (scale.interpolate) {
    return "continuous";
  } else if (scale.interpolator) {
    return "sequential";
  } else if (scale.invertExtent) {
    return "other";
  } else {
    return "ordinal";
  }
}
function legend(legendColor, legendSize, legendWidth, shapePadding, shapeWidth, shapeHeight, margin) {
  if (legendWidth === void 0) {
    legendWidth = 200;
  }
  if (shapePadding === void 0) {
    shapePadding = 5;
  }
  if (shapeWidth === void 0) {
    shapeWidth = 15;
  }
  if (margin === void 0) {
    margin = {
      top: 0,
      right: 5,
      bottom: 0,
      left: 5
    };
  }
  var legendFn = function legendFn(_selection) {
    // d3-svg-legend's rendering code calls .transition() on the selection
    // it's given. That method only exists if d3-transition's prototype
    // patch has run against the SAME Selection class _selection is an
    // instance of - and confirmed by direct debugging, that's not
    // guaranteed just by importing "d3-selection"/"d3-transition" at the
    // same resolved version: Vite's dependency pre-bundling optimizes the
    // "d3" meta-package (what every chart in rawgraphs-charts actually
    // uses to build _selection) and the standalone "d3-selection"/
    // "d3-transition" sub-packages as separate entries, each producing
    // its own bundled copy of the Selection class despite both coming
    // from the identical installed files on disk - so patching the
    // sub-package's prototype patches a different, unrelated object.
    // Importing from "d3" here instead - the same specifier charts uses -
    // makes Vite resolve both to the one shared bundled copy.
    if (!d3.selection.prototype.transition) {
      throw new Error("D3 transition support is unavailable");
    }
    var d3legendColor;
    var w = legendWidth - margin.left - margin.right;
    var legendContainer = _selection.append("g").attr("transform", "translate(" + margin.left + "," + 0 + ")");

    //draw size scale
    if (legendSize && legendSize.title) {
      legendContainer.append("g").attr("class", "legendSize").attr("transform", "translate(0," + margin.top + ")");
      var _d3LegendSize = d3Legend__namespace.legendSize().scale(legendSize.scale).cells(legendSize.scale.domain()).shape(legendSize.shape ? legendSize.shape : "circle").title(legendSize.title).titleWidth(w).labelWrap(w - shapePadding - shapeWidth).labelOffset(5).shapePadding(legendSize.shape === "circle" ? legendSize.scale.range()[1] : shapePadding);
      legendContainer.select(".legendSize").call(_d3LegendSize);
    }
    //draw color scale
    if (legendColor && legendColor.title) {
      var legendColorHeight = legendContainer.select(".legendSize").empty() ? 0 : legendContainer.select(".legendSize").node().getBBox().height + 20;
      legendContainer.append("g").attr("class", "legendColor").attr("transform", "translate(0," + legendColorHeight + ")");
      d3legendColor = d3Legend__namespace.legendColor().shapePadding(shapePadding).title(legendColor.title).titleWidth(w).labelWrap(w - shapePadding - shapeWidth).labelOffset(5).scale(legendColor.scale);
      if (scaleType(legendColor.scale) !== "ordinal") {
        d3legendColor.shapePadding(0).orient("horizontal").shapeWidth(1).shapeHeight(10).cells(w).classPrefix("horizontal-").labelAlign("start").labels(function (_ref) {
          var i = _ref.i,
            genLength = _ref.genLength,
            generatedLabels = _ref.generatedLabels,
            domain = _ref.domain;
          if (i === 0 || i === genLength - 1) {
            return generatedLabels[i];
          }
          if (domain.length === 3 && i === genLength / 2 - 1) {
            return d3Format.format(".01f")((domain[0] + domain[2]) / 2);
          }
        });
      }
      legendContainer.select(".legendColor").call(d3legendColor);
    }

    //Hardcore style with much love
    legendContainer.selectAll("text").attr("font-family", '"Arial", sans-serif').attr("font-size", "10px");
    legendContainer.selectAll(".legendTitle").attr("font-size", "12px").attr("font-weight", "bold");
    legendContainer.selectAll(".horizontal-legendTitle").attr("font-size", "12px").attr("font-weight", "bold");
    legendContainer.selectAll(".horizontal-cell text").style("text-anchor", "middle").attr("text-anchor", "middle");
    legendContainer.selectAll(".horizontal-cell:first-of-type text").style("text-anchor", "start").attr("text-anchor", "start");
    legendContainer.selectAll(".horizontal-cell:last-of-type text").style("text-anchor", "end").attr("text-anchor", "end");
    legendContainer.selectAll(".legendSize circle").attr("fill", "none").attr("stroke", "#ccc");
    legendContainer.selectAll(".legendSize rect").attr("fill", "none").attr("stroke", "#ccc");
  };
  legendFn.addColor = function (_title, _scale) {
    if (!arguments.length) return legendColor;
    legendColor = {
      title: _title,
      scale: _scale
    };
    return legendFn;
  };
  legendFn.addSize = function (_title, _scale, _shape) {
    if (!arguments.length) return legendSize;
    legendSize = {
      title: _title,
      scale: _scale,
      shape: _shape
    };
    return legendFn;
  };
  legendFn.legendWidth = function (_legendWidth) {
    if (!arguments.length) return legendWidth;
    legendWidth = _legendWidth;
    return legendFn;
  };
  return legendFn;
}

// adapted from https://observablehq.com/@bmschmidt/finding-text-occlusion-with-quadtrees

function hasOverlaps(corners, compCorners) {
  return corners[2] < compCorners[3] && corners[3] > compCorners[2] && corners[0] < compCorners[1] && corners[1] > compCorners[0];
}
function insert_and_check(datum, quadtree) {
  var corners = datum._bbox;
  quadtree._max_width = quadtree._max_width || 0;
  quadtree._max_height = quadtree._max_height || 0;
  datum._occluded = false;
  quadtree["visit"](function (node, x0, y0, x1, y1) {
    if (datum._occluded) {
      return true;
    }
    if (node.length) {
      var box_intersects_quad = hasOverlaps(corners, [x0 - quadtree._max_width / 2, x1 + quadtree._max_width / 2, y0 - quadtree._max_height / 2, y1 + quadtree._max_height / 2]);
      if (!box_intersects_quad) {
        return true;
      } else {
        return undefined;
      }
    } else {
      if (hasOverlaps(corners, node.data._bbox)) {
        datum._occluded = true;
        return "break";
      }
    }
  }, [quadtree.x()(datum), quadtree.y()(datum)]);
  if (!datum._occluded) {
    quadtree.add(datum);
    if (quadtree._max_width < corners[1] - corners[0]) {
      quadtree._max_width = corners[1] - corners[0];
    }
    if (quadtree._max_height < corners[3] - corners[2]) {
      quadtree._max_height = corners[3] - corners[2];
    }
  }
}
function formatOcclusion(data) {
  var labels;
  labels = d3Quadtree.quadtree().x(function (d) {
    return (d._bbox[0] + d._bbox[1]) / 2;
  }).y(function (d) {
    return (d._bbox[2] + d._bbox[3]) / 2;
  });

  //labels.extent([-80, -35], [width + 80, height + 35]);
  data.forEach(function (d, i) {
    insert_and_check(d, labels);
    d.order = i;
  });
}
function labelsOcclusion(d3Selection$1, priority) {
  if (priority === void 0) {
    priority = function priority(d) {
      return d.priority;
    };
  }
  if (!d3Selection$1.size()) return;
  var labels = [];
  d3Selection$1.each(function (d, i, e) {
    var bbox = e[i].getBoundingClientRect();
    labels.push({
      priority: priority(d) || 0,
      node: e[i],
      _bbox: [bbox.x, bbox.x + bbox.width, bbox.y, bbox.y + bbox.height]
    });
  });
  labels.sort(function (a, b) {
    return d3Array.descending(a.priority, b.priority);
  });
  formatOcclusion(labels);
  var filled = [];
  labels.forEach(function (d) {
    d3Selection.select(d.node).style("opacity", d._occluded ? 0 : 1);
    if (!d._occluded) filled.push(d);
  });
  return filled;
}

/** Used for built-in method references. */

var _baseHas;
var hasRequired_baseHas;

function require_baseHas () {
	if (hasRequired_baseHas) return _baseHas;
	hasRequired_baseHas = 1;
	var objectProto = Object.prototype;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * The base implementation of `_.has` without support for deep paths.
	 *
	 * @private
	 * @param {Object} [object] The object to query.
	 * @param {Array|string} key The key to check.
	 * @returns {boolean} Returns `true` if `key` exists, else `false`.
	 */
	function baseHas(object, key) {
	  return object != null && hasOwnProperty.call(object, key);
	}

	_baseHas = baseHas;
	return _baseHas;
}

var has_1;
var hasRequiredHas;

function requireHas () {
	if (hasRequiredHas) return has_1;
	hasRequiredHas = 1;
	var baseHas = require_baseHas(),
	    hasPath = require_hasPath();

	/**
	 * Checks if `path` is a direct property of `object`.
	 *
	 * @static
	 * @since 0.1.0
	 * @memberOf _
	 * @category Object
	 * @param {Object} object The object to query.
	 * @param {Array|string} path The path to check.
	 * @returns {boolean} Returns `true` if `path` exists, else `false`.
	 * @example
	 *
	 * var object = { 'a': { 'b': 2 } };
	 * var other = _.create({ 'a': _.create({ 'b': 2 }) });
	 *
	 * _.has(object, 'a');
	 * // => true
	 *
	 * _.has(object, 'a.b');
	 * // => true
	 *
	 * _.has(object, ['a', 'b']);
	 * // => true
	 *
	 * _.has(other, 'a');
	 * // => false
	 */
	function has(object, path) {
	  return object != null && hasPath(object, path, baseHas);
	}

	has_1 = has;
	return has_1;
}

var hasExports = requireHas();
var has = /*@__PURE__*/getDefaultExportFromCjs(hasExports);

function objectsToMatrix(listOfObjects, columns) {
  return listOfObjects.map(function (obj) {
    return columns.map(function (col) {
      return obj[col];
    });
  });
}
function matrixToObjects(matrix, columns) {
  return matrix.map(function (record) {
    var obj = {};
    for (var i = 0; i < columns.length; i++) {
      // BioChartist: a column called "__proto__" would set the prototype of the row (or vanish)
      if (columns[i] !== "__proto__") obj[columns[i]] = record[i];else Object.defineProperty(obj, columns[i], {
        value: record[i],
        writable: true,
        enumerable: true,
        configurable: true
      });
    }
    return obj;
  });
}

var VERSION$2 = "1";
function serializeProject$3(_ref) {
  var userInput = _ref.userInput,
    userData = _ref.userData,
    userDataType = _ref.userDataType,
    parseError = _ref.parseError,
    unstackedData = _ref.unstackedData,
    unstackedColumns = _ref.unstackedColumns,
    data = _ref.data,
    separator = _ref.separator,
    thousandsSeparator = _ref.thousandsSeparator,
    decimalsSeparator = _ref.decimalsSeparator,
    locale = _ref.locale,
    stackDimension = _ref.stackDimension,
    dataSource = _ref.dataSource,
    currentChart = _ref.currentChart,
    mapping = _ref.mapping,
    visualOptions = _ref.visualOptions;
  var project = {
    version: "1"
  };

  /* First stage: user input */
  project.userInput = userInput;
  project.userInputFormat = userDataType;
  project.dataSource = dataSource;

  /* Second stage: parsed */
  project.rawData = objectsToMatrix(userData, Object.keys(data.dataTypes));
  project.parseError = parseError;
  project.parseOptions = {
    separator: separator,
    thousandsSeparator: thousandsSeparator,
    decimalsSeparator: decimalsSeparator,
    locale: locale,
    stackDimension: stackDimension,
    unstackedData: unstackedData,
    unstackedColumns: unstackedColumns
  };

  /* Third stage: typed data ready for chart */
  project.dataTypes = data.dataTypes;

  /* Chart: mapping and visual options */
  project.chart = currentChart.metadata.name;
  project.mapping = mapping;
  project.visualOptions = visualOptions;
  return project;
}
function getOrError$2(object, path) {
  if (!has(object, path)) {
    console.log("IMPORT ERROR", object, path);
    throw new Error("Selected project is not valid");
  }
  return get(object, path);
}
function deserializeProject$3(project, charts) {
  if (project.version !== "1") {
    throw new Error("Invalid version number, please use a suitable deserializer");
  }
  var chartName = getOrError$2(project, "chart");
  var chart = charts.find(function (c) {
    return c.metadata.name === chartName;
  });
  if (!chart) {
    throw new Error("Unknown chart!");
  }
  return {
    userInput: getOrError$2(project, "userInput"),
    userData: matrixToObjects(getOrError$2(project, "rawData"), Object.keys(getOrError$2(project, "dataTypes"))),
    userDataType: getOrError$2(project, "userInputFormat"),
    parseError: getOrError$2(project, "parseError"),
    unstackedData: getOrError$2(project, "parseOptions.unstackedData"),
    unstackedColumns: getOrError$2(project, "parseOptions.unstackedColumns"),
    dataTypes: getOrError$2(project, "dataTypes"),
    separator: getOrError$2(project, "parseOptions.separator"),
    thousandsSeparator: getOrError$2(project, "parseOptions.thousandsSeparator"),
    decimalsSeparator: getOrError$2(project, "parseOptions.decimalsSeparator"),
    locale: getOrError$2(project, "parseOptions.locale"),
    stackDimension: get(project, "parseOptions.stackDimension", undefined),
    dataSource: getOrError$2(project, "dataSource"),
    currentChart: chart,
    mapping: getOrError$2(project, "mapping"),
    visualOptions: getOrError$2(project, "visualOptions")
  };
}

var V1 = /*#__PURE__*/Object.freeze({
  __proto__: null,
  VERSION: VERSION$2,
  deserializeProject: deserializeProject$3,
  serializeProject: serializeProject$3
});

var VERSION$1 = "1.1";
function serializeProject$2(_ref) {
  var userInput = _ref.userInput,
    userData = _ref.userData,
    userDataType = _ref.userDataType,
    parseError = _ref.parseError,
    unstackedData = _ref.unstackedData,
    unstackedColumns = _ref.unstackedColumns,
    data = _ref.data,
    separator = _ref.separator,
    thousandsSeparator = _ref.thousandsSeparator,
    decimalsSeparator = _ref.decimalsSeparator,
    locale = _ref.locale,
    stackDimension = _ref.stackDimension,
    dataSource = _ref.dataSource,
    currentChart = _ref.currentChart,
    mapping = _ref.mapping,
    visualOptions = _ref.visualOptions;
  var project = {
    version: VERSION$1
  };

  /* First stage: user input */
  project.userInput = userInput;
  project.userInputFormat = userDataType;
  project.dataSource = dataSource;

  /* Second stage: parsed */
  project.rawData = objectsToMatrix(userData, Object.keys(data.dataTypes));
  project.parseError = parseError;
  project.parseOptions = {
    separator: separator,
    thousandsSeparator: thousandsSeparator,
    decimalsSeparator: decimalsSeparator,
    locale: locale,
    stackDimension: stackDimension,
    unstackedData: unstackedData,
    unstackedColumns: unstackedColumns
  };

  /* Third stage: typed data ready for chart */
  project.dataTypes = data.dataTypes;

  /* Chart: mapping and visual options */
  project.chart = currentChart.metadata.id;
  project.mapping = mapping;
  project.visualOptions = visualOptions;
  return project;
}
function getOrError$1(object, path) {
  if (!has(object, path)) {
    console.log("IMPORT ERROR", object, path);
    throw new Error("Selected project is not valid");
  }
  return get(object, path);
}
function deserializeProject$2(project, charts) {
  if (project.version !== VERSION$1) {
    throw new Error("Invalid version number, please use a suitable deserializer");
  }
  var chartId = getOrError$1(project, "chart");
  var chart = charts.find(function (c) {
    return c.metadata.id === chartId;
  });
  if (!chart) {
    throw new Error("Unknown chart!");
  }
  return {
    userInput: getOrError$1(project, "userInput"),
    userData: matrixToObjects(getOrError$1(project, "rawData"), Object.keys(getOrError$1(project, "dataTypes"))),
    userDataType: getOrError$1(project, "userInputFormat"),
    parseError: getOrError$1(project, "parseError"),
    unstackedData: getOrError$1(project, "parseOptions.unstackedData"),
    unstackedColumns: getOrError$1(project, "parseOptions.unstackedColumns"),
    dataTypes: getOrError$1(project, "dataTypes"),
    separator: getOrError$1(project, "parseOptions.separator"),
    thousandsSeparator: getOrError$1(project, "parseOptions.thousandsSeparator"),
    decimalsSeparator: getOrError$1(project, "parseOptions.decimalsSeparator"),
    locale: getOrError$1(project, "parseOptions.locale"),
    stackDimension: get(project, "parseOptions.stackDimension", undefined),
    dataSource: getOrError$1(project, "dataSource"),
    currentChart: chart,
    mapping: getOrError$1(project, "mapping"),
    visualOptions: getOrError$1(project, "visualOptions")
  };
}

var V1_1 = /*#__PURE__*/Object.freeze({
  __proto__: null,
  VERSION: VERSION$1,
  deserializeProject: deserializeProject$2,
  serializeProject: serializeProject$2
});

var VERSION = "1.2";
function serializeProject$1(_ref) {
  var userInput = _ref.userInput,
    userData = _ref.userData,
    userDataType = _ref.userDataType,
    parseError = _ref.parseError,
    unstackedData = _ref.unstackedData,
    unstackedColumns = _ref.unstackedColumns,
    data = _ref.data,
    separator = _ref.separator,
    thousandsSeparator = _ref.thousandsSeparator,
    decimalsSeparator = _ref.decimalsSeparator,
    locale = _ref.locale,
    stackDimension = _ref.stackDimension,
    dataSource = _ref.dataSource,
    currentChart = _ref.currentChart,
    mapping = _ref.mapping,
    visualOptions = _ref.visualOptions,
    customChart = _ref.customChart,
    styleOptions = _ref.styleOptions;
  var project = {
    version: VERSION
  };

  /* First stage: user input */
  project.userInput = userInput;
  project.userInputFormat = userDataType;
  project.dataSource = dataSource;

  /* Second stage: parsed */
  project.rawData = objectsToMatrix(userData, Object.keys(data.dataTypes));
  project.parseError = parseError;
  project.parseOptions = {
    separator: separator,
    thousandsSeparator: thousandsSeparator,
    decimalsSeparator: decimalsSeparator,
    locale: locale,
    stackDimension: stackDimension,
    unstackedData: unstackedData,
    unstackedColumns: unstackedColumns
  };

  /* Third stage: typed data ready for chart */
  project.dataTypes = data.dataTypes;

  /* Chart: mapping and visual options */
  project.chart = currentChart.metadata.id;
  project.mapping = mapping;
  project.visualOptions = visualOptions;

  /* iGraphs: chart-independent style (optional, absent in older projects) */
  if (styleOptions) {
    project.styleOptions = styleOptions;
  }

  /* Custom chart */
  project.customChart = customChart;
  return project;
}
function getOrError(object, path) {
  if (!has(object, path)) {
    console.log("IMPORT ERROR", object, path);
    throw new Error("Selected project is not valid");
  }
  return get(object, path);
}
function deserializeProject$1(project, defaultCharts) {
  if (project.version !== VERSION) {
    throw new Error("Invalid version number, please use a suitable deserializer");
  }
  var chartId = getOrError(project, "chart");
  var chart = defaultCharts.find(function (c) {
    return c.metadata.id === chartId;
  });
  if (!chart) {
    if (!project.customChart) {
      throw new Error("Unknown chart!");
    }
    // NOTE: OK, this is not very good...
    // But the alternativie is to break to the deserializeProject signature
    // and make it async ... for now we try to mantein the same signature
    // of old importers
    chart = {
      metadata: {
        id: chartId
      },
      rawCustomChart: project.customChart
    };
  }
  return {
    userInput: getOrError(project, "userInput"),
    userData: matrixToObjects(getOrError(project, "rawData"), Object.keys(getOrError(project, "dataTypes"))),
    userDataType: getOrError(project, "userInputFormat"),
    parseError: getOrError(project, "parseError"),
    unstackedData: getOrError(project, "parseOptions.unstackedData"),
    unstackedColumns: getOrError(project, "parseOptions.unstackedColumns"),
    dataTypes: getOrError(project, "dataTypes"),
    separator: getOrError(project, "parseOptions.separator"),
    thousandsSeparator: getOrError(project, "parseOptions.thousandsSeparator"),
    decimalsSeparator: getOrError(project, "parseOptions.decimalsSeparator"),
    locale: getOrError(project, "parseOptions.locale"),
    stackDimension: get(project, "parseOptions.stackDimension", undefined),
    dataSource: getOrError(project, "dataSource"),
    currentChart: chart,
    mapping: getOrError(project, "mapping"),
    visualOptions: getOrError(project, "visualOptions"),
    styleOptions: get(project, "styleOptions", undefined)
  };
}

var V1_2 = /*#__PURE__*/Object.freeze({
  __proto__: null,
  VERSION: VERSION,
  deserializeProject: deserializeProject$1,
  serializeProject: serializeProject$1
});

var DESERIALIZERS = keyBy([V1, V1_1, V1_2], "VERSION");

/**
 * Serializes a rawgraphs project to json format
 * @param {Object} project
 * @param {string} [version="latest"]
 * @returns {string}
 */

function serializeProject(project, version) {
  if (version === void 0) {
    version = "latest";
  }
  var defaultSerializer = version === "latest" ? DESERIALIZERS[VERSION].serializeProject : function () {
    throw new Error("No serializer found for version " + version);
  };
  var serializer = get(DESERIALIZERS, version + ".serializeProject", defaultSerializer);
  return serializer(project);
}

/**
 * Deserializes a project from JSON
 * @param {string} serializedProject
 * @param {object} charts
 * @returns
 */
function deserializeProject(serializedProject, charts) {
  try {
    var parsedProject = JSON.parse(serializedProject);
    var version = get(parsedProject, "version", "unknown");
    if (DESERIALIZERS[version]) {
      try {
        return DESERIALIZERS[version].deserializeProject(parsedProject, charts);
      } catch (e) {
        throw new Error("Can't open your project. " + e.message);
      }
    } else {
      throw new Error("Can't open your project. Invalid file");
    }
  } catch (e) {
    throw new Error("Can't open your project. " + e.message);
  }
}
function registerSerializerDeserializer(version, serializer, deserializer) {
  DESERIALIZERS[version] = {
    serializeProject: serializer,
    deserializeProject: deserializer,
    VERSION: version
  };
}

exports.NumberParser = NumberParser;
exports.arrayGetter = arrayGetter;
exports.chart = chart;
exports.colorPresets = colorPresets;
exports.dateFormats = dateFormats;
exports.deserializeProject = deserializeProject;
exports.getAggregator = getAggregator;
exports.getAggregatorNames = getAggregatorNames;
exports.getAvailableScaleTypes = getAvailableScaleTypes;
exports.getColorDomain = getColorDomain;
exports.getColorScale = getColorScale;
exports.getContainerOptions = getContainerOptions;
exports.getDefaultColorScale = getDefaultColorScale;
exports.getDefaultDimensionAggregation = getDefaultDimensionAggregation;
exports.getDefaultOptionsValues = getDefaultOptionsValues;
exports.getDimensionAggregator = getDimensionAggregator;
exports.getEnabledOptions = getEnabledOptions;
exports.getInitialScaleValues = getInitialScaleValues;
exports.getOptionsConfig = getOptionsConfig;
exports.getPresetScale = getPresetScale;
exports.getTypeName = getTypeName;
exports.getValueType = getValueType;
exports.inferTypes = inferTypes;
exports.labelsOcclusion = labelsOcclusion;
exports.legend = legend;
exports.makeMapper = makeMapper;
exports.overrideBaseOptions = overrideBaseOptions;
exports.parseDataset = parseDataset;
exports.registerAggregation = registerAggregation;
exports.registerSerializerDeserializer = registerSerializerDeserializer;
exports.serializeProject = serializeProject;
exports.translateDateFormat = translateDateFormat;
exports.unregisterAggregation = unregisterAggregation;
exports.validateMapperDefinition = validateMapperDefinition;
exports.validateMapping = validateMapping;
