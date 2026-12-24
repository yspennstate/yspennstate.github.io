/* Ray tracer for the cubic surface {F = 0} seen in stereographic projection from S^3, with balls drawn along curves.
 *   cubic SCENE.txt OUT.rgb
 * SCENE: width height; pole N (4); basis e1 e2 e3 (12); eye, forward, right, up (12); half-width of view;
 *        bounding radius; Lipschitz bound of F; number of balls; per ball: centre (3), radius, rgb (3), group.
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct { double x, y, z; } V;
typedef struct { V c; double r; double col[3]; int g; } Ball;
typedef struct { V c; double r; int first, last; } Group;

static double N[4], E[3][4];
static V add(V a, V b) { return (V){a.x + b.x, a.y + b.y, a.z + b.z}; }
static V mul(V a, double s) { return (V){a.x * s, a.y * s, a.z * s}; }
static double dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static V norm(V a) { return mul(a, 1 / sqrt(dot(a, a))); }

static void sphere_point(V X, double p[4])
{
    double s = dot(X, X);
    for (int i = 0; i < 4; i++)
        p[i] = (2 * (X.x * E[0][i] + X.y * E[1][i] + X.z * E[2][i]) + (s - 1) * N[i]) / (s + 1);
}

/* coordinates (x, y, u, v) */
static double F(V X)
{
    double p[4];
    sphere_point(X, p);
    double x = p[0], y = p[1], u = p[2], v = p[3];
    return x * x * u - x * u * u - u * y * y + x * v * v - 2 * (x + u) * y * v;
}

static int hit_ball(V o, V d, V c, double r, double *t)
{
    V w = add(c, mul(o, -1));
    double b = dot(w, d), disc = b * b - dot(w, w) + r * r;
    if (disc < 0) return 0;
    *t = b - sqrt(disc);
    return *t > 0;
}

int main(int argc, char **argv)
{
    if (argc != 3) return 1;
    FILE *f = fopen(argv[1], "r");
    int W, H, nb;
    double half, R, lip;
    V eye, fw, rt, up;
    if (fscanf(f, "%d %d", &W, &H) != 2) return 2;
    for (int i = 0; i < 4; i++) if (fscanf(f, "%lf", &N[i]) != 1) return 2;
    for (int k = 0; k < 3; k++) for (int i = 0; i < 4; i++) if (fscanf(f, "%lf", &E[k][i]) != 1) return 2;
    V *vs[4] = {&eye, &fw, &rt, &up};
    for (int k = 0; k < 4; k++) if (fscanf(f, "%lf %lf %lf", &vs[k]->x, &vs[k]->y, &vs[k]->z) != 3) return 2;
    if (fscanf(f, "%lf %lf %lf %d", &half, &R, &lip, &nb) != 4) return 2;
    Ball *B = malloc(sizeof(Ball) * nb);
    Group *G = malloc(sizeof(Group) * (nb + 1));
    int ng = 0;
    for (int i = 0; i < nb; i++) {
        Ball *b = &B[i];
        if (fscanf(f, "%lf %lf %lf %lf %lf %lf %lf %d", &b->c.x, &b->c.y, &b->c.z, &b->r,
                   &b->col[0], &b->col[1], &b->col[2], &b->g) != 8) return 2;
        if (!ng || B[i - 1].g != b->g) G[ng++] = (Group){b->c, 0, i, i + 1};
        else G[ng - 1].last = i + 1;
    }
    fclose(f);
    for (int k = 0; k < ng; k++) {
        V c = {0, 0, 0};
        for (int i = G[k].first; i < G[k].last; i++) c = add(c, B[i].c);
        c = mul(c, 1.0 / (G[k].last - G[k].first));
        double r = 0;
        for (int i = G[k].first; i < G[k].last; i++) {
            V w = add(B[i].c, mul(c, -1));
            double q = sqrt(dot(w, w)) + B[i].r;
            if (q > r) r = q;
        }
        G[k].c = c; G[k].r = r;
    }
    V light = norm(add(add(mul(rt, -.5), mul(up, .7)), mul(fw, -.6)));
    FILE *out = fopen(argv[2], "wb");
    unsigned char *row = malloc(3 * W);
    for (int j = 0; j < H; j++) {
        for (int i = 0; i < W; i++) {
            double sx = (2 * (i + .5) / W - 1) * half, sy = (1 - 2 * (j + .5) / H) * half * H / W;
            V d = norm(add(fw, add(mul(rt, sx), mul(up, sy)))), o = eye;
            double col[3] = {0, 0, 0}, acc = 0;
            /* nearest ball */
            double tb = 1e30, t;
            int hb = -1;
            for (int k = 0; k < ng; k++) {
                V w = add(G[k].c, mul(o, -1));
                double b = dot(w, d);
                if (dot(w, w) - b * b > G[k].r * G[k].r) continue;
                for (int m = G[k].first; m < G[k].last; m++)
                    if (hit_ball(o, d, B[m].c, B[m].r, &t) && t < tb) { tb = t; hb = m; }
            }
            /* surface inside the bounding ball, by sphere tracing */
            double b = -dot(o, d), disc = b * b - dot(o, o) + R * R;
            if (disc > 0) {
                double t0 = b - sqrt(disc), t1 = b + sqrt(disc);
                if (t1 > tb) t1 = tb;
                t = t0 > 0 ? t0 : 0;
                double prev = F(add(o, mul(d, t)));
                while (t < t1 && acc < .97) {
                    V X = add(o, mul(d, t));
                    double s = (1 + dot(X, X)) / 2, step = fabs(prev) / lip * s;
                    if (step < .0015) step = .0015;
                    if (step > .25 * s) step = .25 * s;
                    double tn = t + step;
                    double val = F(add(o, mul(d, tn)));
                    if (val * prev < 0 && tn < t1) {
                        double lo = t, hi = tn;
                        for (int it = 0; it < 30; it++) {
                            double mid = .5 * (lo + hi);
                            if (F(add(o, mul(d, mid))) * prev > 0) lo = mid; else hi = mid;
                        }
                        V Y = add(o, mul(d, lo));
                        double h = 1e-5;
                        V g = {F(add(Y, (V){h, 0, 0})) - F(add(Y, (V){-h, 0, 0})),
                               F(add(Y, (V){0, h, 0})) - F(add(Y, (V){0, -h, 0})),
                               F(add(Y, (V){0, 0, h})) - F(add(Y, (V){0, 0, -h}))};
                        V n = norm(g);
                        double nd = dot(n, d);
                        if (nd > 0) n = mul(n, -1);
                        double diff = fabs(dot(n, light)), lam = .28 + .72 * diff;
                        V hv = norm(add(light, mul(d, -1)));
                        double spec = pow(fabs(dot(n, hv)), 60) * .55;
                        double p[4];
                        sphere_point(Y, p);
                        double inv = p[0] * p[0] + p[1] * p[1] - p[2] * p[2] - p[3] * p[3];
                        double w = .5 + .5 * inv;          /* invariant of the five-fold map */
                        double base[3] = {.10 + .85 * w * w, .45 + .25 * w, .85 - .60 * w};
                        double line = fabs(inv * 8 - floor(inv * 8 + .5)) < .035 ? .60 : 1;
                        double graze = 1 - fabs(nd), alpha = .25 + .45 * graze * graze * graze;
                        if (line < 1) alpha += .2;
                        for (int c = 0; c < 3; c++) col[c] += (1 - acc) * alpha * fmin(1, base[c] * lam * line + spec);
                        acc += (1 - acc) * alpha;
                    }
                    t = tn;
                    prev = val;
                }
            }
            double bg[3] = {.035, .045, .095};
            if (hb >= 0 && acc < .97) {
                V P = add(o, mul(d, tb)), n = norm(add(P, mul(B[hb].c, -1)));
                double lam = .35 + .65 * fmax(0, dot(n, light));
                V hv = norm(add(light, mul(d, -1)));
                double spec = pow(fmax(0, dot(n, hv)), 40) * .6;
                for (int c = 0; c < 3; c++) col[c] += (1 - acc) * fmin(1, B[hb].col[c] * lam + spec);
            } else {
                for (int c = 0; c < 3; c++) col[c] += (1 - acc) * bg[c];
            }
            for (int c = 0; c < 3; c++) row[3 * i + c] = (unsigned char)(255 * fmin(1, col[c]) + .5);
        }
        fwrite(row, 1, 3 * W, out);
    }
    fclose(out);
    return 0;
}
