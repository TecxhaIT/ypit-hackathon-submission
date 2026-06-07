'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quiz_results extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.quiz,{foreignKey:'quiz_id',type:DataTypes.STRING})
      this.belongsTo(models.users,{foreignKey:'student_id'})
    }
  }
  quiz_results.init({
    // student_id is student userID
    student_id: DataTypes.INTEGER,
    quiz_id: DataTypes.STRING,
    score: DataTypes.INTEGER,
    average: DataTypes.DECIMAL(11,2),
    position: DataTypes.INTEGER,
    status:DataTypes.STRING,
    percentage:DataTypes.DECIMAL(11,2),
    time_used:DataTypes.INTEGER,
    published:DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'quiz_results',
    tableName: 'quiz_results'
  });
  return quiz_results;
};