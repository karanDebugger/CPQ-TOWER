CREATE INDEX `exceptions_quote_state_idx` ON `exceptions` (`quoteId`,`state`);--> statement-breakpoint
CREATE INDEX `exceptions_updated_at_idx` ON `exceptions` (`updatedAt`);--> statement-breakpoint
CREATE INDEX `synthetic_quotes_created_at_idx` ON `synthetic_quotes` (`createdAt`);--> statement-breakpoint
CREATE INDEX `synthetic_quotes_scope_idx` ON `synthetic_quotes` (`productFamily`,`channel`,`region`,`quoteType`);--> statement-breakpoint
CREATE INDEX `synthetic_quotes_status_idx` ON `synthetic_quotes` (`quoteStatus`,`orderStatus`);