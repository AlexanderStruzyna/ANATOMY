"""The creases of the hands (real3d.js, section 12, the body block of the skin shader) are drawn from the palm's frame and the finger
joints. This prints them from fine/head.bin, so that they can be pasted into real3d.js after head.bin is made again (tools/skin/head.py):

    python3 tools/skin/hands.py

The skin spots of head.bin (key spot, see head.py body()) hold, for each finger of one hand in order thumb, index, middle, ring, little:
the finger tip, the back of the knuckle (the joint lies 1 cm under it), the back of the middle joint (0.7 cm under it), and after the
thumb, middle and little finger a spot on the palm. The palm frame: origin at the middle palm spot, U toward the middle finger's knuckle,
V from the little finger's knuckle to the index finger's, W out of the palm. The last joint of a finger lies a middle phalanx along the
last bone's direction from the middle joint; the thumb's pad looks to the middle of the palm and forward."""
import gzip, json, os, struct, sys
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
unit = lambda v: v / np.linalg.norm(v)
v3 = lambda a: 'vec3( %s )' % ', '.join('%.3f' % x for x in a)

def read(path):
    b = gzip.decompress(open(path, 'rb').read()); n = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4 + n]); o = 4 + n
    K = {'uint16': np.uint16, 'int16': np.int16, 'uint8': np.uint8, 'int8': np.int8}
    return {k: np.frombuffer(b, K[v[0]], v[2], o + v[1]) for k, v in h.items()}

def main():
    sp = read(os.path.join(ROOT, 'fine', 'head.bin'))['spot'].reshape(-1, 6) / 100.0
    O = sp[10, :3]; U = unit(sp[8, :3] - O); V = sp[5, :3] - sp[15, :3]; V = unit(V - U * (V @ U)); W = np.cross(U, V)
    print('const vec3 r3hO = %s, r3hU = %s, r3hV = %s, r3hW = %s;' % (v3(O), v3(U), v3(V), v3(W)))
    # finger: tip spot, knuckle spot, middle joint spot, length of the middle phalanx (cm), radius of the finger (cm)
    for name, t, m, p, mid, rr in (('index', 4, 5, 6, 2.3, 1.6), ('middle', 7, 8, 9, 2.4, 1.6), ('ring', 11, 12, 13, 2.25, 1.5), ('little', 14, 15, 16, 1.9, 1.35)):
        tip, ms, ps = sp[t, :3], sp[m, :3], sp[p, :3]; A1 = unit(ps - ms); A2 = unit(tip - ps); W1 = unit(W - A1 * (W @ A1)); W2 = unit(W - A2 * (W @ A2))
        J1 = ms + W1; J2 = ps + W2 * 0.7; Am = unit(A1 + A2); Wm = unit(W - Am * (W @ Am)); J3 = J2 + A2 * mid
        print('r3hJ( q, nb, %s, %s, %s, %.2f, vec2( 1.7, 9.0 ), 0.3, px, dk, gr );' % (v3(J1), v3(A1), v3(W1), rr), '     //', name)
        print('r3hJ( q, nb, %s, %s, %s, %.2f, vec2( -0.2, 0.2 ), 0.6, px, dk, gr );' % (v3(J2), v3(Am), v3(Wm), rr))
        print('r3hJ( q, nb, %s, %s, %s, %.2f, vec2( 0.0, 0.32 ), 0.35, px, dk, gr );' % (v3(J3), v3(A2), v3(W2), rr * 0.9))
    tip, ms, ps = sp[0, :3], sp[1, :3], sp[2, :3]; A1 = unit(ps - ms); A2 = unit(tip - ps); Pt = unit(W * 0.55 - V * 0.8)
    P1 = unit(Pt - A1 * (Pt @ A1)); P2 = unit(Pt - A2 * (Pt @ A2)); J1 = ms + P1; J2 = ps + P2 * 0.7
    print('r3hJ( q, nb, %s, %s, %s, 2.0, vec2( 0.5, 9.0 ), 0.3, px, dk, gr );' % (v3(J1), v3(A1), v3(P1)), '     // thumb')
    print('r3hJ( q, nb, %s, %s, %s, 1.8, vec2( -0.15, 0.15 ), 0.8, px, dk, gr );' % (v3(J2), v3(A2), v3(P2)))

if __name__ == '__main__': main()
