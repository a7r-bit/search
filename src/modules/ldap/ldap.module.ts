import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import Strategy from 'passport-ldapauth';
import { ConfigService } from '@nestjs/config';
import Logger, { LOGGER_KEY } from '../../shared/infrastructure/logger/domain/logger';
import { LdapUserPayload } from './domain/ldap.user.payload';
import { LdapConfig } from './domain/config/ldap-config.interface';

@Injectable()
export class LdapStrategy extends PassportStrategy(Strategy, 'ldap') {
    constructor(
        @Inject(LOGGER_KEY) private logger: Logger,
        private readonly config: ConfigService,
    ) {
        const ldapConfig: LdapConfig = {
            host: config.getOrThrow<string>('LDAP_HOST'),
            port: config.getOrThrow<number>('LDAP_PORT'),
            adminDn: config.getOrThrow<string>('LDAP_ADMIN_DN'),
            adminPassword: config.getOrThrow<string>('LDAP_ADMIN_PASSWORD'),
            usersDn: config.getOrThrow<string>('LDAP_USERS_DN'),
            searchFilter: config.getOrThrow<string>('LDAP_SEARCH_FILTER'),
            tlsEnabled: config.getOrThrow<boolean>('LDAP_TLS_ENABLED'),
        };
        super({
            server: {
                url: `ldap://${ldapConfig.host}:${ldapConfig.port}`,
                bindDN: ldapConfig.adminDn,
                bindCredentials: ldapConfig.adminPassword,
                searchBase: ldapConfig.usersDn,
                searchFilter: ldapConfig.searchFilter,
            },
            usernameField: 'username',
            passwordField: 'password',
        });
    }

    async validate(user: Record<string, unknown>): Promise<LdapUserPayload> {
        const uidNumber = String(user.sAMAccountName ?? user.uid ?? '');
        this.logger.info(`LDAP successful authentication for uidNumber: ${uidNumber}`);
        return { ...user, uidNumber };
    }
}
