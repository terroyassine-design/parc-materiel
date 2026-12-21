import { definirJeton, definirSessionExpiree, requete } from '../http';

jest.mock('expo-constants', () => ({
    __esModule: true,
    default: { expoConfig: { hostUri: '192.168.1.10:8081' } },
}));

const repondre = (status: number, corps: unknown) => ({
    ok: status < 400,
    status,
    text: async () => JSON.stringify(corps),
});
const fauxFetch = jest.fn();
const expiree = jest.fn();

beforeEach(() => {
    jest.resetAllMocks();
    globalThis.fetch = fauxFetch;
    definirSessionExpiree(expiree);
    definirJeton(null);
});

it('envoie le jeton quand on est connecté, et rien sinon', async () => {
    fauxFetch.mockResolvedValue(repondre(200, []));

    await requete('/api/engins');
    expect(fauxFetch.mock.calls[0][1].headers.Authorization).toBeUndefined();

    definirJeton('abc');
    await requete('/api/engins');
    expect(fauxFetch.mock.calls[1][1].headers.Authorization).toBe('Bearer abc');
});

it('signale une session expirée sur un 401', async () => {
    definirJeton('abc');
    fauxFetch.mockResolvedValue(repondre(401, { erreur: 'expirée' }));
    await expect(requete('/api/engins')).rejects.toMatchObject({ status: 401 });
    expect(expiree).toHaveBeenCalledTimes(1);
});

it('ne confond pas un mauvais mot de passe avec une session expirée', async () => {
    fauxFetch.mockResolvedValue(repondre(401, { erreur: 'incorrect' }));
    await expect(requete('/api/connexion', { methode: 'POST' })).rejects.toThrow('incorrect');
    expect(expiree).not.toHaveBeenCalled();
});

it("ignore le 401 d'une ancienne session si on s'est reconnecté entre-temps", async () => {
    definirJeton('ancien');
    fauxFetch.mockImplementation(async () => {
        definirJeton('nouveau');
        return repondre(401, { erreur: 'expirée' });
    });
    await expect(requete('/api/engins')).rejects.toMatchObject({ status: 401 });
    expect(expiree).not.toHaveBeenCalled();
});
