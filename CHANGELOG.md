# 12.0.0-beta.0

Note this is a beta release for testing.

`jest-axe` now checks for an existing `axe-core` dependency before defaulting to `axe-core@^4.14.1`.

## How to upgrade

- check you are running Node.js version 22 or above
- install `axe-core` with `npm install --save-dev axe-core@latest`

## Pull requests

These changes were made in the following pull requests:

- [Remove dependency on `chalk` to use native Node.js styleText](https://github.com/NickColley/jest-axe/pull/331)
- [Move `axe-core` and `jest-matchers-utils` to peerDependencies](https://github.com/NickColley/jest-axe/pull/360)

# 11.0.0

- Update axe-core to version 4.12.1 - see https://github.com/dequelabs/axe-core/releases for changes between 4.10.2 to 4.12.1
- Support Jest 30 (jest-matcher-utils to 30.4.1) which drops support for Node.js 16.x - see upgrade guide here https://jestjs.io/docs/upgrading-to-jest30#compatibility

# 10.0.0

- Update axe-core to version 4.10.2 - thanks [@daniel-nagy](https://github.com/daniel-nagy).

# 9.0.0

- Update axe-core to version 4.9.1 - thanks [@1Copenut](https://github.com/1Copenut) and [@longmatthewh](https://github.com/longmatthewh).
- Update minimum Node.js version to 16

# 8.0.0

- Update axe-core to version 4.7.2 - thanks [@hpinkos](https://github.com/hpinkos) and [@philcon93](https://github.com/philcon93).

# 7.0.0

Update main dependencies:

- axe-core from version 4.4.1 to 4.5.1 - thanks [@jbchr](https://github.com/jbchr).
- chalk updated from version 4.1.0 to 4.1.2
- jest-matcher-utils updated from version 27.0.2 to 29.2.2

Breaking changes:

- axe-core includes new rules and checks which may need to be fixed or turned off
- axe-core help messages updates will change your snapshot output
- no longer support Node.js 10 and 12

# 6.0.1

- [Fix "Not implemented: window.computedStyle(elt, pseudoElt)" errors](https://github.com/NickColley/jest-axe/pull/252/commits/48824b2400b23bf2ff11bcccd090cf868b4fd8ec).

# 6.0.0

- Update axe-core to version 4.4.1 - thanks [@dafnem1](https://github.com/dafnem1).

# 5.0.1

- Pin axe-core to version 4.2.1 to prevent unintentional breaking changes from patch versions.

# 5.0.0

- Update [axe-core to version 4.2.1](https://github.com/nickcolley/jest-axe/pull/169) - thanks [@lpelypenko](https://github.com/lpelypenko).

# 4.1.0

- You can now [filter violations by user impact](https://github.com/nickcolley/jest-axe#setting-the-level-of-user-impact) - thanks [@martiL](https://github.com/martiL).

# 4.0.0

- Update [axe-core to version 4](https://github.com/dequelabs/axe-core/releases/tag/v4.0.0).

# 3.5.0

- [Add a globalOptions configuration property to setup custom rules and checks](https://github.com/nickcolley/jest-axe/pull/114) - thanks [@dwightjack](https://github.com/@dwightjack)

See [setting custom rules and checks](https://github.com/nickcolley/jest-axe#setting-custom-rules-and-checks) for usage.

# 3.4.0

- Update axe-core to 3.5.0

# 3.3.0

- [Update axe-core to 3.4.1](https://github.com/nickcolley/jest-axe/pull/83) - thanks [@mohanraj-r](https://github.com/mohanraj-r)

# 3.2.0

- Improved support for using DOM nodes which makes jest-axe work better with testing libraries such as @testing-library, React and Vue - thanks to [@dakebl](https://github.com/dakebl) for contributing this, and everyone for helping review this.
- Improved help text output including colour highlighting - thanks to [@dakebl](https://github.com/dakebl)
- Update axe-core to 3.3.1, you may need to update any snapshot tests.
- Update dependencies to avoid vulnerability warnings - thanks to [@chimericdream](https://github.com/chimericdream) for the prompt

See the [full 3.2.0 milestone](https://github.com/nickcolley/jest-axe/milestone/1) for all related issues and pull requests.

# 3.1.1

- Ensure that jest-axe cleans up the document after it runs [(Issue #50)](https://github.com/nickcolley/jest-axe/issues/50) Thanks @thomasheyenbrock and @camdub !
- Update axe-core to 3.1.2

# 3.1.0

- Add extend-expect file - [(PR #44)](https://github.com/nickcolley/jest-axe/pull/44) Thanks @kentcdodds
- Update axe-core to v3.1.1, update jest-matcher-utils to 23.5.0

# 3.0.0

- Allow Node.js 6.x to use jest-axe - [(PR #40)](https://github.com/nickcolley/jest-axe/pull/40)

Breaking changes:

- Update axe-core to 3.x - [(PR #39)](https://github.com/nickcolley/jest-axe/pull/39)

# 2.1.4

- Only publish index.js - [(PR #22)](https://github.com/nickcolley/jest-axe/pull/22)

# 2.1.3

- Loosen Node engines requirement to 8.x - [(PR #20)](https://github.com/nickcolley/jest-axe/pull/20)

# 2.1.2

- Allow Node.js versions higher than LTS to run jest-axe - [(PR #13)](https://github.com/nickcolley/jest-axe/pull/13) Thanks @connor-baer

# 2.1.1

- Fixed a bug with default options being mutated - [(Commit)](https://github.com/nickcolley/jest-axe/commit/60412a52461e610ab6d2391441edda0a803d0dc5)

# 2.1.0

(Made a mistake publishing, so is a minor version when should have been a patch)

- Nit: replaced 'var' with 'const' - [(PR #2)](https://github.com/nickcolley/jest-axe/pull/2) Thanks @JoshuaKGoldberg

# 2.0.0

Breaking changes:

- Fixed typo in matcher which will require you to update any tests that depend on this incorrect spelling.

# 1.0.0

Initial project
