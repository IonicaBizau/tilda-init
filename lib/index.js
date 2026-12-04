"use strict";

const isThere = require("is-there")
    , ul = require("ul")
    , path = require("path")
    , abs = require("abs")
    , rJson = require("r-package-json")
    , wJson = require("w-package-json")
    , oneByOne = require("one-by-one")
    , writeFile = require("write-file-p")
    , camelo = require("camelo")
    , npm = require("spawn-npm")
    , fs = require("fs")
    ;

/**
 * tildaInit
 * Init the cli interface.
 *
 * @name tildaInit
 * @function
 * @param {String} dir The dir path.
 * @param {Object} opts An object containing:
 *
 *  - `path` (String): The executable path (default: `bin/{name}.js`)
 *  - `name` (String): The command name (default: the package name)
 *  - `install` (Boolean): Whether to install `tilda` (default: `true`)
 *  - `onStep` (Function): Called with a message before each step.
 *
 * @param {Function} cb The callback function.
 */
module.exports = function testerInit (dir, opts, cb) {

    if (typeof opts === "function") {
        cb = opts;
        opts = {};
    }

    let indexPath = "";
    const step = msg => typeof opts.onStep === "function" && opts.onStep(msg);

    oneByOne([
        next => rJson(dir, next)
      , (next, pack) => {
            opts = ul.merge(opts, {
                name: pack.name
              , path: `bin/${opts.name || pack.name}.js`
              , install: true
            });

            dir = path.normalize(abs(dir));
            indexPath = path.join(dir, opts.path);
            isThere(indexPath, exists => next(exists && new Error(`${opts.path} already exists. Refusing to override it.`), pack));
        }
      , (next, pack) => {
            step("Updating package.json");

            if (pack.bin && typeof pack.bin === "string") {
                pack.bin = { [pack.name]: pack.bin };
            }
            pack = ul.merge(pack, {
                bin: {}
            });
            pack.bin = pack.bin || {};
            pack.bin[opts.name] = opts.path;
            wJson(dir, pack, err => next(err, pack));
        }
      , (next, pack) => {
            step(`Creating ${opts.path}`);
            let cName = camelo(pack.name);
            writeFile(indexPath, `#!/usr/bin/env node
"use strict";

const Tilda = require("tilda")
    , ${cName} = require("..")
    ;

new Tilda(\`$\{__dirname\}/../package.json\`, {
    options: [
        {
            name: "foo"
          , opts: ["f", "foo"]
          , desc: "Dummy argument"
        }
    ]
}).main(action => {
    /* Do something there */
    console.log("Hello World!");
});`, next);
        }
      , next => {
            if (!opts.install) { return next(); }
            step("Installing tilda");
            npm("install", {
                "save": true
              , _: ["tilda"]
            }, { cwd: dir, _showOutput: true }, next);
        }
      , next => {
            step("Making it executable");
            fs.chmod(indexPath, "755", next);
        }
    ], err => cb(err, err ? undefined : { name: opts.name, path: indexPath }));
};
