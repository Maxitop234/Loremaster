.DEFAULT_GOAL := help
WEB := apps/web
MOBILE := apps/mobile
CONVERTER := packages/tiptap_converter

.PHONY: help up down test test-web test-mobile lint lint-web lint-mobile contracts

help: ## List available targets
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-14s %s\n", $$1, $$2}'

up: ## Start local services (Postgres, Mailpit)
	docker compose up -d

down: ## Stop local services
	docker compose down

test: test-web test-mobile ## Run every test suite

test-web: ## Pest + Vitest
	cd $(WEB) && php artisan test && npm run test --if-present

test-mobile: ## Dart converter + Flutter tests
	cd $(CONVERTER) && dart test
	cd $(MOBILE) && flutter test

lint: lint-web lint-mobile ## Run every linter

lint-web: ## Pint, Larastan, tsc, ESLint
	cd $(WEB) && vendor/bin/pint --test && vendor/bin/phpstan analyse && npm run types --if-present && npm run lint --if-present

lint-mobile: ## dart analyze / flutter analyze
	cd $(CONVERTER) && dart analyze
	cd $(MOBILE) && flutter analyze

contracts: ## Regenerate contracts/openapi/v1.yaml and the Dart API client
	@echo "Defined in Phase 2 (see docs/ADR/0001-monorepo-layout.md)."
