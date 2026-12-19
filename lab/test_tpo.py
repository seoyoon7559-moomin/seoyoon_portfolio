import unittest
from evaluate_tpo import evaluate


class TestEvaluation(unittest.TestCase):
    def test_scores(self):
        y = {'a':[1,0,1,1,0], 'b':[0,1,0,0,1]}
        s = {'b':[.1,.7,.1,.1,.9], 'a':[.7,.2,.6,.6,.2]}
        self.assertEqual(evaluate(y,s)['mAP'],1)
        s['b'][0] = .9
        self.assertAlmostEqual(evaluate(y,s)['mAP'],.9)
        with self.assertRaises(ValueError):
            evaluate(y,y)
        with self.assertRaises(ValueError):
            evaluate(y,{'a':s['a']})
        with self.assertRaises(ValueError):
            evaluate({'a':y['a']},{'a':s['a']})


if __name__ == '__main__':
    unittest.main()
