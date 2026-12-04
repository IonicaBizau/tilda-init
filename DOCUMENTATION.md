## Documentation

You can see below the API reference of this module.

### `tildaInit(dir, opts, cb)`
Init the cli interface.

#### Params
- **String** `dir`: The dir path.
- **Object** `opts`: An object containing:
 - `path` (String): The executable path (default: `bin/{name}.js`)
 - `name` (String): The command name (default: the package name)
 - `install` (Boolean): Whether to install `tilda` (default: `true`)
 - `onStep` (Function): Called with a message before each step.
- **Function** `cb`: The callback function.

