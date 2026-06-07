'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class subject_learning_outcome extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.subjects,{foreignKey:'subject_id'})
    }
  }
  subject_learning_outcome.init({
    subject_id: DataTypes.INTEGER,
    school_id: DataTypes.INTEGER,
    my_class_id:DataTypes.INTEGER,
    marking_period_id: DataTypes.INTEGER,
    content: DataTypes.STRING,
    total_mark: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'subject_learning_outcome',
    tableName: 'subject_learning_outcomes'
  });
  return subject_learning_outcome;
};