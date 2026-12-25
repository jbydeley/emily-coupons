{
  description = "Coupons";
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
  inputs.systems.url = "github:nix-systems/default";
  inputs.flake-utils = {
    url = "github:numtide/flake-utils";
    inputs.systems.follows = "systems";
  };

  outputs = {
    nixpkgs,
    flake-utils,
    ...
  }:
    flake-utils.lib.eachDefaultSystem (
      system: let
        pkgs = nixpkgs.legacyPackages.${system};
      in {
        # The prerendered site: a directory of static files for any web server.
        packages.default = pkgs.buildNpmPackage {
          pname = "coupons";
          version = (pkgs.lib.importJSON ./package.json).version;
          src = ./.;

          nodejs = pkgs.nodejs_24;
          # Reads hashes from package-lock.json, so there is no npmDepsHash to update.
          npmDeps = pkgs.importNpmLock {npmRoot = ./.;};
          npmConfigHook = pkgs.importNpmLock.npmConfigHook;

          installPhase = ''
            runHook preInstall
            cp -r build $out
            runHook postInstall
          '';
        };

        devShells.default = pkgs.mkShell {
          packages = [
            pkgs.nodejs_24
            pkgs.bashInteractive
          ];
        };
      }
    );
}
